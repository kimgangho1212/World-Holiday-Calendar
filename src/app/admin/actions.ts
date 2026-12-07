'use server';

import { randomBytes } from 'node:crypto';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath, updateTag } from 'next/cache';
import { z } from 'zod';
import { CONTENT_TAG, readSiteContentFresh, saveMedia, saveSiteContent, storageBackend, writeStoredAuth } from '@/lib/content/store';
import {
  adUnitSchema,
  holidayAddSchema,
  holidayOverrideSchema,
  siteContentSchema,
  travelSpotSchema,
  type SiteContent,
} from '@/lib/content/types';
import { endSession, getAdminCredential, requireAdmin, sessionSecret, startSession } from '@/lib/admin/session';
import { hashPassword, safeEqual, verifyPassword } from '@/lib/admin/crypto';
import { rateLimit } from '@/lib/utils/rate-limit';
import { getHolidayYearRaw } from '@/lib/holidays/service';
import { getCountry } from '@/lib/countries';

/**
 * 관리자 서버 동작 — 로그인 외의 모든 동작은 맨 앞에서 requireAdmin()으로 서버에서 다시 확인한다.
 * (화면을 숨기는 것만으로는 막을 수 없으므로 저장 요청마다 쿠키 서명·계정 지문을 검사)
 */

export type ActionResult = { ok: boolean; message: string };

const newId = () => randomBytes(6).toString('hex');

function storageError(): ActionResult | null {
  if (storageBackend() === 'none') return { ok: false, message: '저장소(Vercel Blob)가 연결되지 않아 저장할 수 없습니다.' };
  return null;
}

/** 내용 일부를 고쳐 저장하고, 사이트 전체 화면을 새로 만들도록 표시 */
async function mutate(fn: (c: SiteContent) => void): Promise<ActionResult> {
  await requireAdmin();
  const err = storageError();
  if (err) return err;
  try {
    const content = await readSiteContentFresh();
    fn(content);
    await saveSiteContent(siteContentSchema.parse(content));
  } catch (e) {
    if (e instanceof z.ZodError) return { ok: false, message: `입력값을 확인해 주세요: ${e.issues[0]?.path.join('.')} ${e.issues[0]?.message}` };
    console.error('[admin] save failed', e);
    return { ok: false, message: '저장 중 오류가 났습니다. 잠시 후 다시 시도해 주세요.' };
  }
  updateTag(CONTENT_TAG);
  revalidatePath('/[locale]', 'layout');
  revalidatePath('/ads.txt');
  return { ok: true, message: '저장했습니다. 사이트에 바로 반영됩니다.' };
}

// ───────────── 로그인 ─────────────

export async function loginAction(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  if (!sessionSecret()) return { ok: false, message: '관리자 기능이 아직 설정되지 않았습니다(ADMIN_SESSION_SECRET).' };
  const h = await headers();
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'anon';
  // 같은 곳에서 10분에 10번까지만 시도 (비밀번호 맞히기 방지)
  if (!rateLimit(`admin-login:${ip}`, 10, 10 * 60_000).ok) return { ok: false, message: '시도가 너무 많습니다. 10분 뒤에 다시 해 주세요.' };

  const username = String(form.get('username') ?? '').trim();
  const password = String(form.get('password') ?? '');
  const cred = await getAdminCredential();
  const okUser = !!cred && safeEqual(username, cred.username);
  const okPass = !!cred && verifyPassword(password, cred.passwordHash);
  if (!cred || !okUser || !okPass) {
    await new Promise((r) => setTimeout(r, 400));
    return { ok: false, message: '아이디 또는 비밀번호가 맞지 않습니다.' };
  }
  await startSession(cred);
  redirect('/admin');
}

export async function logoutAction() {
  await endSession();
  redirect('/admin/login');
}

export async function changePasswordAction(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  await requireAdmin();
  const err = storageError();
  if (err) return err;
  const cred = await getAdminCredential();
  const current = String(form.get('current') ?? '');
  const username = String(form.get('username') ?? '').trim();
  const next = String(form.get('next') ?? '');
  const confirm = String(form.get('confirm') ?? '');
  if (!cred || !verifyPassword(current, cred.passwordHash)) return { ok: false, message: '지금 비밀번호가 맞지 않습니다.' };
  if (!/^[A-Za-z0-9._-]{4,32}$/.test(username)) return { ok: false, message: '아이디는 영문·숫자·. _ - 로 4~32자여야 합니다.' };
  if (next.length < 10) return { ok: false, message: '새 비밀번호는 10자 이상으로 해 주세요.' };
  if (next !== confirm) return { ok: false, message: '새 비밀번호 확인이 서로 다릅니다.' };
  const passwordHash = hashPassword(next);
  try {
    await writeStoredAuth({ username, passwordHash, changedAt: new Date().toISOString() });
  } catch (e) {
    console.error('[admin] password save failed', e);
    return { ok: false, message: '저장 중 오류가 났습니다.' };
  }
  // 새 계정으로 다시 로그인 처리 (다른 기기의 기존 로그인은 자동으로 풀림)
  await startSession({ username, passwordHash, source: 'stored' });
  return { ok: true, message: '바꿨습니다. 다음 로그인부터 새 아이디·비밀번호를 쓰세요.' };
}

// ───────────── 공휴일 ─────────────

export interface AdminHolidayRow {
  date: string;
  nameLocal: string;
  nameKo?: string;
  nameEn: string;
  type: string;
  isDayOff: boolean;
  isMainDay?: boolean;
}

export async function loadHolidaysAction(country: string, year: number) {
  await requireAdmin();
  const cc = country.toUpperCase();
  if (!getCountry(cc) || !Number.isInteger(year) || year < 1900 || year > 2100) return { rows: [] as AdminHolidayRow[], content: null };
  const raw = await getHolidayYearRaw(cc, year);
  const content = await readSiteContentFresh();
  const prefix = `${year}-`;
  return {
    rows: raw.holidays.map((h) => ({ date: h.date!, nameLocal: h.nameLocal, nameKo: h.names?.ko, nameEn: h.nameEn, type: h.type, isDayOff: h.isDayOff, isMainDay: h.isMainDay })) as AdminHolidayRow[],
    content: {
      overrides: content.holidays.overrides.filter((o) => o.country === cc && o.date.startsWith(prefix)),
      added: content.holidays.added.filter((a) => a.country === cc && a.date.startsWith(prefix)),
    },
  };
}

const opt = (v: FormDataEntryValue | null) => {
  const s = String(v ?? '').trim();
  return s === '' ? undefined : s;
};

export async function saveHolidayOverrideAction(form: FormData): Promise<ActionResult> {
  const o = holidayOverrideSchema.safeParse({
    country: String(form.get('country') ?? '').toUpperCase(),
    date: form.get('date'),
    match: form.get('match'),
    hidden: form.get('hidden') === 'on',
    nameLocal: opt(form.get('nameLocal')),
    nameKo: opt(form.get('nameKo')),
    nameEn: opt(form.get('nameEn')),
    note: opt(form.get('note')),
  });
  if (!o.success) return { ok: false, message: '입력값을 확인해 주세요.' };
  return mutate((c) => {
    const list = c.holidays.overrides.filter((x) => !(x.country === o.data.country && x.date === o.data.date && x.match === o.data.match));
    list.push(o.data);
    c.holidays.overrides = list;
  });
}

export async function resetHolidayOverrideAction(country: string, date: string, match: string): Promise<ActionResult> {
  return mutate((c) => {
    c.holidays.overrides = c.holidays.overrides.filter((x) => !(x.country === country && x.date === date && x.match === match));
  });
}

export async function addHolidayAction(form: FormData): Promise<ActionResult> {
  const a = holidayAddSchema.safeParse({
    id: newId(),
    country: String(form.get('country') ?? '').toUpperCase(),
    date: form.get('date'),
    nameLocal: form.get('nameLocal'),
    nameKo: opt(form.get('nameKo')),
    nameEn: opt(form.get('nameEn')),
    type: form.get('type'),
    note: opt(form.get('note')),
  });
  if (!a.success) return { ok: false, message: '날짜와 이름(현지어)을 확인해 주세요.' };
  return mutate((c) => {
    c.holidays.added.push(a.data);
  });
}

export async function deleteAddedHolidayAction(id: string): Promise<ActionResult> {
  return mutate((c) => {
    c.holidays.added = c.holidays.added.filter((x) => x.id !== id);
  });
}

// ───────────── 화면 문구 ─────────────

export async function saveMessagesAction(locale: string, changes: Record<string, string | null>): Promise<ActionResult> {
  const { LOCALES } = await import('@/i18n/locales');
  if (!(LOCALES as readonly string[]).includes(locale)) return { ok: false, message: '언어를 확인해 주세요.' };
  return mutate((c) => {
    const cur = { ...(c.messages[locale] ?? {}) };
    for (const [k, v] of Object.entries(changes)) {
      if (!/^[A-Za-z0-9_.-]{1,200}$/.test(k)) continue;
      if (v === null) delete cur[k];
      else cur[k] = v.slice(0, 5000);
    }
    c.messages[locale] = cur;
  });
}

// ───────────── 여행지 ─────────────

function parseSpot(form: FormData, id: string) {
  const months = form.getAll('months').map(Number).filter((m) => m >= 1 && m <= 12);
  return travelSpotSchema.safeParse({
    id,
    country: String(form.get('country') ?? '').toUpperCase(),
    name: { ko: String(form.get('nameKo') ?? '').trim(), en: String(form.get('nameEn') ?? '').trim() },
    blurb: { ko: String(form.get('blurbKo') ?? '').trim(), en: String(form.get('blurbEn') ?? '').trim() },
    lat: Number(form.get('lat')),
    lng: Number(form.get('lng')),
    months: [...new Set(months)].sort((a, b) => a - b),
  });
}

export async function saveTravelSpotAction(form: FormData): Promise<ActionResult> {
  const id = String(form.get('id') ?? '');
  const isBase = form.get('isBase') === '1';
  const s = parseSpot(form, id || `x-${newId()}`);
  if (!s.success || !s.data.name.ko || !getCountry(s.data.country)) return { ok: false, message: '나라·이름·좌표를 확인해 주세요.' };
  return mutate((c) => {
    if (isBase) c.travel.edited[s.data.id] = s.data;
    else c.travel.added = [...c.travel.added.filter((x) => x.id !== s.data.id), s.data];
  });
}

export async function setTravelHiddenAction(id: string, hidden: boolean): Promise<ActionResult> {
  return mutate((c) => {
    c.travel.hidden = hidden ? [...new Set([...c.travel.hidden, id])] : c.travel.hidden.filter((x) => x !== id);
  });
}

export async function resetTravelSpotAction(id: string): Promise<ActionResult> {
  return mutate((c) => {
    delete c.travel.edited[id];
  });
}

export async function deleteTravelSpotAction(id: string): Promise<ActionResult> {
  return mutate((c) => {
    c.travel.added = c.travel.added.filter((x) => x.id !== id);
    c.travel.hidden = c.travel.hidden.filter((x) => x !== id);
  });
}

// ───────────── 광고 ─────────────

export async function saveAdSettingsAction(form: FormData): Promise<ActionResult> {
  const clientId = String(form.get('adsenseClientId') ?? '').trim();
  if (clientId && !/^ca-pub-\d{10,20}$/.test(clientId)) return { ok: false, message: '애드센스 게시자 ID는 ca-pub- 로 시작하는 값이어야 합니다.' };
  return mutate((c) => {
    c.ads.enabled = form.get('enabled') === 'on';
    c.ads.adsenseClientId = clientId;
  });
}

export async function saveAdUnitAction(form: FormData): Promise<ActionResult> {
  const id = String(form.get('id') || '') || newId();
  const kind = String(form.get('kind'));
  const linkUrl = opt(form.get('linkUrl'));
  const imageUrl = opt(form.get('imageUrl'));
  const safeUrl = (u?: string) => !u || /^https:\/\//.test(u) || u.startsWith('/api/media/');
  if (!safeUrl(linkUrl) || !safeUrl(imageUrl)) return { ok: false, message: '주소는 https:// 로 시작해야 합니다.' };
  const u = adUnitSchema.safeParse({
    id,
    name: String(form.get('name') ?? '').trim() || '광고',
    placement: form.get('placement'),
    kind,
    enabled: form.get('enabled') === 'on',
    imageUrl,
    linkUrl,
    alt: opt(form.get('alt')),
    html: kind === 'html' ? String(form.get('html') ?? '') : undefined,
    height: form.get('height') ? Number(form.get('height')) : undefined,
    adsenseSlot: opt(form.get('adsenseSlot')),
    startDate: String(form.get('startDate') ?? ''),
    endDate: String(form.get('endDate') ?? ''),
  });
  if (!u.success) return { ok: false, message: `입력값을 확인해 주세요 (${u.error.issues[0]?.path.join('.')})` };
  return mutate((c) => {
    const i = c.ads.units.findIndex((x) => x.id === id);
    if (i >= 0) c.ads.units[i] = u.data;
    else c.ads.units.push(u.data);
  });
}

export async function deleteAdUnitAction(id: string): Promise<ActionResult> {
  return mutate((c) => {
    c.ads.units = c.ads.units.filter((x) => x.id !== id);
  });
}

const IMAGE_TYPES: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp' };

export async function uploadAdImageAction(form: FormData): Promise<ActionResult & { url?: string }> {
  await requireAdmin();
  const err = storageError();
  if (err) return err;
  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: '그림 파일을 골라 주세요.' };
  const ext = IMAGE_TYPES[file.type];
  if (!ext) return { ok: false, message: 'PNG·JPG·GIF·WEBP 그림만 올릴 수 있습니다.' };
  if (file.size > 2 * 1024 * 1024) return { ok: false, message: '그림은 2MB 이하로 올려 주세요.' };
  const name = `ads/${Date.now()}-${newId()}.${ext}`;
  try {
    await saveMedia(name, file, file.type);
  } catch (e) {
    console.error('[admin] upload failed', e);
    return { ok: false, message: '올리기에 실패했습니다.' };
  }
  return { ok: true, message: '그림을 올렸습니다. 저장을 눌러야 광고에 적용됩니다.', url: `/api/media/${name}` };
}

// ───────────── 개인정보처리방침 ─────────────

/**
 * 편집 글 형식:
 *   # 제목
 *   소개 문단
 *   ## 1. 섹션 제목
 *   - 항목
 */
export async function savePrivacyAction(lang: 'ko' | 'en', text: string | null): Promise<ActionResult> {
  if (lang !== 'ko' && lang !== 'en') return { ok: false, message: '언어를 확인해 주세요.' };
  if (text === null) {
    return mutate((c) => {
      delete c.pages.privacy[lang];
    });
  }
  const { parseLegalText } = await import('@/lib/content/legal-text');
  const doc = parseLegalText(text);
  if (!doc.title || doc.sections.length === 0) return { ok: false, message: '맨 위에 "# 제목", 섹션마다 "## 섹션 제목"을 넣어 주세요.' };
  return mutate((c) => {
    c.pages.privacy[lang] = doc;
  });
}
