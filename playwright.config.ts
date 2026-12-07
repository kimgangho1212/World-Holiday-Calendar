import { randomBytes, scryptSync } from 'node:crypto';
import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E2E_PORT ?? 3100);

/** E2E 전용 관리자 계정 (운영 계정과 무관한 테스트 값). tests/e2e/admin.spec.ts 와 같은 값 */
const E2E_ADMIN_PASSWORD = 'e2e-password-123';
const salt = randomBytes(16);
const e2eHash = `scrypt$16384$8$1$${salt.toString('base64url')}$${scryptSync(E2E_ADMIN_PASSWORD, salt, 32, { N: 16384, r: 8, p: 1 }).toString('base64url')}`;

/**
 * E2E 테스트 — 프로덕션 빌드(next start)에 대해 실행.
 * 사전 준비: npm run build
 * 클라우드 샌드박스처럼 브라우저가 미리 설치된 환경은 PLAYWRIGHT_CHROMIUM_PATH 로 실행 파일 지정 가능.
 */
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'off',
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : {},
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npx next start -p ${PORT}`,
    port: PORT,
    reuseExistingServer: true,
    env: {
      ADMIN_USERNAME: 'e2e-admin',
      ADMIN_PASSWORD_HASH: e2eHash,
      ADMIN_SESSION_SECRET: 'e2e-session-secret-0123456789abcdefghij',
      ADMIN_INSECURE_COOKIE: '1',
    },
    timeout: 120_000,
  },
});
