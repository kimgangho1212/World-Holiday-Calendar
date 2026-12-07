import { describe, expect, it } from 'vitest';
import { credentialVersion, hashPassword, signSession, verifyPassword, verifySession } from '@/lib/admin/crypto';
import { applyHolidayEdits, applyMessageOverrides, applyTravelEdits, flattenMessages, pickAd } from '@/lib/content/apply';
import { legalToText, parseLegalText } from '@/lib/content/legal-text';
import { emptyContent, parseContent } from '@/lib/content/types';
import type { Holiday } from '@/lib/holidays/types';
import type { TravelSpot } from '@/data/travel';

describe('관리자 비밀번호·로그인 쿠키', () => {
  it('해시한 비밀번호만 맞다고 판단', () => {
    const h = hashPassword('correct horse battery');
    expect(h.startsWith('scrypt$')).toBe(true);
    expect(verifyPassword('correct horse battery', h)).toBe(true);
    expect(verifyPassword('wrong password!!', h)).toBe(false);
    expect(verifyPassword('x', 'garbage')).toBe(false);
  });

  it('서명이 바뀌거나 만료된 쿠키는 거부', () => {
    const secret = 'a'.repeat(40);
    const now = 1_000_000;
    const t = signSession({ u: 'admin', v: 'v1', exp: now + 60 }, secret);
    expect(verifySession(t, secret, now)?.u).toBe('admin');
    expect(verifySession(t, 'b'.repeat(40), now)).toBeNull();
    expect(verifySession(t, secret, now + 61)).toBeNull();
    const [body, sig] = t.split('.');
    const forged = Buffer.from(JSON.stringify({ u: 'admin', v: 'v1', exp: now + 999999 })).toString('base64url');
    expect(verifySession(`${forged}.${sig}`, secret, now)).toBeNull();
    expect(verifySession(`${body}.`, secret, now)).toBeNull();
    expect(verifySession(undefined, secret, now)).toBeNull();
  });

  it('비밀번호가 바뀌면 계정 지문이 달라져 기존 로그인이 풀린다', () => {
    expect(credentialVersion('admin', 'h1')).not.toBe(credentialVersion('admin', 'h2'));
  });
});

const hol = (date: string, nameLocal: string, extra: Partial<Holiday> = {}): Holiday => ({
  id: date, countryCode: 'KR', subdivisions: null, date, year: 2027, nameLocal, nameEn: nameLocal, names: { ko: nameLocal },
  type: 'public', isNational: true, isSubstitute: false, isWorkdayOverride: false, isDayOff: true, status: 'official', calendar: 'gregorian',
  source: { id: 'x', providerName: 'x', sourceType: 'rules' }, ...extra,
});

describe('공휴일 수정 적용', () => {
  const base = [hol('2027-01-01', '신정'), hol('2027-03-01', '삼일절')];

  it('수정이 없으면 원래 목록 그대로', () => {
    expect(applyHolidayEdits(base, emptyContent(), 'KR', 2027)).toBe(base);
  });

  it('이름 고치기·숨기기·추가', () => {
    const c = emptyContent();
    c.holidays.overrides.push({ country: 'KR', date: '2027-01-01', match: '신정', nameKo: '새해 첫날' });
    c.holidays.overrides.push({ country: 'KR', date: '2027-03-01', match: '삼일절', hidden: true });
    c.holidays.added.push({ id: 'abcd1234', country: 'KR', date: '2027-06-03', nameLocal: '임시공휴일', type: 'temporary' });
    c.holidays.added.push({ id: 'abcd5678', country: 'JP', date: '2027-06-03', nameLocal: '他国', type: 'temporary' });
    const out = applyHolidayEdits(base, c, 'KR', 2027);
    expect(out.map((h) => h.date)).toEqual(['2027-01-01', '2027-06-03']);
    expect(out[0].names?.ko).toBe('새해 첫날');
    expect(out[1].isDayOff).toBe(true);
    expect(out[1].source.sourceType).toBe('manual');
    // 다른 연도에는 영향 없음
    expect(applyHolidayEdits(base, c, 'KR', 2028)).toBe(base);
  });
});

describe('여행지·문구·광고', () => {
  const spot = (id: string): TravelSpot => ({ id, country: 'KR', name: { ko: id, en: id }, blurb: { ko: '', en: '' }, lat: 0, lng: 0, months: [5] });

  it('여행지 고침·숨김·추가', () => {
    const c = emptyContent();
    c.travel.edited.jeju = { ...spot('jeju'), name: { ko: '제주', en: 'Jeju' } };
    c.travel.hidden.push('busan');
    c.travel.added.push(spot('x-new'));
    const out = applyTravelEdits([spot('jeju'), spot('busan')], c);
    expect(out.map((s) => s.id)).toEqual(['jeju', 'x-new']);
    expect(out[0].name.ko).toBe('제주');
  });

  it('문구 덮어쓰기는 있는 글자만 바꾸고 원본은 그대로', () => {
    const msgs = { home: { title: '원래', sub: { a: 'A' } }, weekday: { short: ['일'] } };
    const out = applyMessageOverrides(msgs, { 'home.title': '새 제목', 'home.sub.a': 'B', 'nope.x': 'y', 'home.sub': 'z' });
    expect(out.home.title).toBe('새 제목');
    expect(out.home.sub.a).toBe('B');
    expect(msgs.home.title).toBe('원래');
    expect(flattenMessages(msgs)).toEqual({ 'home.title': '원래', 'home.sub.a': 'A' });
  });

  it('광고는 전체 스위치가 꺼져 있으면 절대 나오지 않는다', () => {
    const c = emptyContent();
    c.ads.units.push({ id: 'ad000001', name: 'a', placement: 'footer', kind: 'image', enabled: true, imageUrl: 'https://x/a.png' });
    expect(pickAd(c, 'footer', '2027-01-01')).toBeNull();
    c.ads.enabled = true;
    expect(pickAd(c, 'footer', '2027-01-01')?.id).toBe('ad000001');
    expect(pickAd(c, 'home', '2027-01-01')).toBeNull();
    c.ads.units[0].endDate = '2026-12-31';
    expect(pickAd(c, 'footer', '2027-01-01')).toBeNull();
  });

  it('깨진 저장 내용은 빈 내용으로', () => {
    expect(parseContent({ ads: { enabled: 'yes' } })).toEqual(emptyContent());
    expect(emptyContent().ads.enabled).toBe(false);
  });
});

describe('개인정보처리방침 글 형식', () => {
  it('글 ↔ 구조 왕복', () => {
    const doc = { title: '제목', intro: '소개', sections: [{ title: '1. 가', body: ['하나', '둘'] }] };
    expect(parseLegalText(legalToText(doc))).toEqual(doc);
  });
});
