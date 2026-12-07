import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { readStoredAuth } from '@/lib/content/store';
import { credentialVersion, signSession, verifySession } from './crypto';

export const ADMIN_COOKIE = 'whc_admin';
const SESSION_HOURS = 12;

export interface AdminCredential {
  username: string;
  passwordHash: string;
  source: 'stored' | 'env';
}

/** 현재 유효한 관리자 계정: 관리자 화면에서 바꾼 값 > 환경변수(ADMIN_USERNAME, ADMIN_PASSWORD_HASH) */
export async function getAdminCredential(): Promise<AdminCredential | null> {
  const stored = await readStoredAuth();
  if (stored) return { username: stored.username, passwordHash: stored.passwordHash, source: 'stored' };
  const username = process.env.ADMIN_USERNAME?.trim();
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (username && passwordHash) return { username, passwordHash, source: 'env' };
  return null;
}

/** 로그인 쿠키 서명 키 (32자 이상). 없으면 관리자 로그인 자체를 막는다. */
export function sessionSecret(): string {
  const s = process.env.ADMIN_SESSION_SECRET ?? '';
  return s.length >= 32 ? s : '';
}

export async function startSession(cred: AdminCredential) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_HOURS * 3600;
  const token = signSession({ u: cred.username, v: credentialVersion(cred.username, cred.passwordHash), exp }, sessionSecret());
  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' && process.env.ADMIN_INSECURE_COOKIE !== '1',
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_HOURS * 3600,
  });
}

export async function endSession() {
  (await cookies()).set(ADMIN_COOKIE, '', { path: '/', maxAge: 0 });
}

/** 로그인한 관리자면 아이디, 아니면 null */
export async function currentAdmin(): Promise<string | null> {
  const secret = sessionSecret();
  if (!secret) return null;
  const p = verifySession((await cookies()).get(ADMIN_COOKIE)?.value, secret);
  if (!p) return null;
  const cred = await getAdminCredential();
  if (!cred || p.u !== cred.username || p.v !== credentialVersion(cred.username, cred.passwordHash)) return null;
  return p.u;
}

/** 관리자 화면·저장 동작 맨 앞에서 호출 — 로그인하지 않았으면 로그인 화면으로 */
export async function requireAdmin(): Promise<string> {
  const u = await currentAdmin();
  if (!u) redirect('/admin/login');
  return u;
}
