import { afterEach, describe, expect, it, vi } from 'vitest';

async function load(client?: string) {
  vi.resetModules();
  if (client === undefined) vi.stubEnv('NEXT_PUBLIC_ADSENSE_CLIENT_ID', '');
  else vi.stubEnv('NEXT_PUBLIC_ADSENSE_CLIENT_ID', client);
  return import('@/app/ads.txt/route');
}

afterEach(() => vi.unstubAllEnvs());

describe('ads.txt', () => {
  it('게시자 ID가 없으면 404', async () => {
    const { GET } = await load();
    expect((await GET()).status).toBe(404);
  });

  it('잘못된 형식의 ID는 광고를 켜지 않는다', async () => {
    const { GET } = await load('pub-123');
    expect((await GET()).status).toBe(404);
  });

  it('게시자 ID가 있으면 구글 판매자 줄을 출력', async () => {
    const { GET } = await load('ca-pub-1234567890123456');
    const res = await GET();
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n');
  });
});
