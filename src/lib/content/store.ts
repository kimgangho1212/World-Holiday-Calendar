import 'server-only';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { unstable_cache } from 'next/cache';
import { get, put } from '@vercel/blob';
import { emptyContent, parseContent, siteContentSchema, type SiteContent } from './types';

/**
 * 사이트 내용·관리자 계정 저장소.
 * - 운영(Vercel): Vercel Blob 비공개(private) 저장소. 바깥에서는 읽을 수 없고 서버만 토큰으로 읽고 쓴다.
 * - 내 컴퓨터(개발·테스트): 프로젝트 폴더의 .data/ 아래 JSON 파일.
 * - Vercel 인데 Blob 이 연결되지 않았으면: 기본 내용으로 동작하고 저장은 막는다.
 */

export const CONTENT_TAG = 'site-content';
const CONTENT_PATH = 'cms/site-content.json';
const AUTH_PATH = 'cms/admin-auth.json';
const LOCAL_DIR = path.join(process.cwd(), '.data');

type Backend = 'blob' | 'local' | 'none';

export function storageBackend(): Backend {
  if (process.env.BLOB_READ_WRITE_TOKEN) return 'blob';
  if (process.env.VERCEL) return 'none';
  return 'local';
}

async function readJson(pathname: string): Promise<unknown | null> {
  const backend = storageBackend();
  if (backend === 'blob') {
    const r = await get(pathname, { access: 'private', useCache: false });
    if (!r || r.statusCode !== 200 || !r.stream) return null;
    return JSON.parse(await new Response(r.stream).text());
  }
  if (backend === 'local') {
    try {
      return JSON.parse(await fs.readFile(path.join(LOCAL_DIR, pathname), 'utf8'));
    } catch {
      return null;
    }
  }
  return null;
}

async function writeJson(pathname: string, data: unknown): Promise<void> {
  const body = JSON.stringify(data, null, 1);
  const backend = storageBackend();
  if (backend === 'blob') {
    await put(pathname, body, { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60 });
    return;
  }
  if (backend === 'local') {
    const file = path.join(LOCAL_DIR, pathname);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, body, 'utf8');
    return;
  }
  throw new Error('STORAGE_NOT_CONFIGURED');
}

/** 저장소를 실제로 읽는다 (캐시 없음 — 관리자 화면용) */
export async function readSiteContentFresh(): Promise<SiteContent> {
  try {
    return parseContent((await readJson(CONTENT_PATH)) ?? {});
  } catch (e) {
    console.error('[content] read failed', e);
    return emptyContent();
  }
}

/**
 * 방문자 화면용: 서버 캐시에 보관하고, 관리자가 저장할 때만 새로 읽는다(태그 무효화).
 * 덕분에 방문자가 많아도 저장소 읽기 횟수는 거의 늘지 않는다.
 */
const cachedContent = unstable_cache(readSiteContentFresh, ['site-content-v1'], { tags: [CONTENT_TAG] });

export async function getSiteContent(): Promise<SiteContent> {
  if (storageBackend() === 'none') return emptyContent();
  try {
    return await cachedContent();
  } catch {
    // 빌드 중 등 캐시를 쓸 수 없는 환경
    return readSiteContentFresh();
  }
}

export async function saveSiteContent(content: SiteContent): Promise<void> {
  const valid = siteContentSchema.parse({ ...content, updatedAt: new Date().toISOString() });
  await writeJson(CONTENT_PATH, valid);
}

/** 관리자 화면에서 바꾼 아이디·비밀번호(해시). 없으면 환경변수 값을 쓴다. */
export interface StoredAuth {
  username: string;
  passwordHash: string;
  changedAt: string;
}

export async function readStoredAuth(): Promise<StoredAuth | null> {
  try {
    const raw = (await readJson(AUTH_PATH)) as Partial<StoredAuth> | null;
    if (raw && typeof raw.username === 'string' && typeof raw.passwordHash === 'string') return raw as StoredAuth;
  } catch (e) {
    console.error('[auth] read failed', e);
  }
  return null;
}

export async function writeStoredAuth(auth: StoredAuth): Promise<void> {
  await writeJson(AUTH_PATH, auth);
}

/** 광고 그림 올리기 (비공개 저장소 → /api/media/... 로 내보냄) */
export async function saveMedia(pathname: string, file: Blob, contentType: string): Promise<void> {
  const backend = storageBackend();
  if (backend === 'blob') {
    await put(pathname, file, { access: 'private', allowOverwrite: false, addRandomSuffix: false, contentType });
    return;
  }
  if (backend === 'local') {
    const fileOut = path.join(LOCAL_DIR, pathname);
    await fs.mkdir(path.dirname(fileOut), { recursive: true });
    await fs.writeFile(fileOut, Buffer.from(await file.arrayBuffer()));
    return;
  }
  throw new Error('STORAGE_NOT_CONFIGURED');
}

export async function readMedia(pathname: string): Promise<{ body: ReadableStream<Uint8Array> | Buffer; contentType: string } | null> {
  const backend = storageBackend();
  if (backend === 'blob') {
    const r = await get(pathname, { access: 'private' });
    if (!r || r.statusCode !== 200 || !r.stream) return null;
    return { body: r.stream, contentType: r.blob.contentType ?? 'application/octet-stream' };
  }
  if (backend === 'local') {
    try {
      const buf = await fs.readFile(path.join(LOCAL_DIR, pathname));
      const ext = pathname.split('.').pop()?.toLowerCase();
      const type = ext === 'png' ? 'image/png' : ext === 'gif' ? 'image/gif' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
      return { body: buf, contentType: type };
    } catch {
      return null;
    }
  }
  return null;
}
