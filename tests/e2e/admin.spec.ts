import { expect, test, type Page } from '@playwright/test';

// playwright.config.ts 의 E2E 전용 계정
const USER = 'e2e-admin';
const PASS = 'e2e-password-123';

async function login(page: Page) {
  await page.goto('/admin/login');
  await page.getByLabel('아이디').fill(USER);
  await page.getByLabel('비밀번호').fill(PASS);
  await page.getByRole('button', { name: '로그인' }).click();
  await expect(page.getByRole('heading', { name: '대시보드' })).toBeVisible();
}

test.describe('관리자 권한', () => {
  test('로그인하지 않으면 관리자 화면에 들어갈 수 없다', async ({ page }) => {
    for (const p of ['/admin', '/admin/holidays', '/admin/ads', '/admin/account']) {
      await page.goto(p);
      await expect(page).toHaveURL(/\/admin\/login$/);
    }
    // 위조 쿠키도 거부
    await page.context().addCookies([{ name: 'whc_admin', value: 'eyJ1IjoiZTJlLWFkbWluIn0.forged', url: page.url() }]);
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  test('틀린 비밀번호는 거부', async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByLabel('아이디').fill(USER);
    await page.getByLabel('비밀번호').fill('wrong-password');
    await page.getByRole('button', { name: '로그인' }).click();
    await expect(page.getByText('아이디 또는 비밀번호가 맞지 않습니다.')).toBeVisible();
  });

  test('관리자 화면은 검색엔진에 노출하지 않는다', async ({ page }) => {
    await page.goto('/admin/login');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });
});

test.describe('관리자 편집 (desktop)', () => {
  test.describe.configure({ mode: 'serial' });
  test.skip(({ isMobile }) => isMobile, '저장 테스트는 한 번만 실행');

  test('공휴일 이름을 고치면 사이트에 바로 반영되고 원래대로 되돌릴 수 있다', async ({ page }) => {
    await login(page);
    await page.getByRole('link', { name: '공휴일', exact: true }).click();
    await page.getByRole('spinbutton', { name: '연도' }).fill('2027');
    await expect(page.getByText('불러오는 중…')).toHaveCount(0);
    const first = page.locator('main li button').first();
    await expect(first).toContainText('01-01');
    await first.click();
    await page.getByLabel('이름 (한국어)').first().fill('E2E 새해 첫날');
    await page.getByRole('button', { name: '저장' }).first().click();
    await expect(page.getByText('저장했습니다').first()).toBeVisible();

    await page.goto('/holidays/kr/2027');
    await expect(page.getByText('E2E 새해 첫날').first()).toBeVisible();

    await page.goto('/admin/holidays');
    await page.getByRole('spinbutton', { name: '연도' }).fill('2027');
    await page.locator('main li button', { hasText: 'E2E 새해 첫날' }).click();
    await page.getByRole('button', { name: '원래대로' }).click();
    await expect(page.getByText('저장했습니다').first()).toBeVisible();
    await page.goto('/holidays/kr/2027');
    await expect(page.getByText('E2E 새해 첫날')).toHaveCount(0);
  });

  test('화면 문구를 바꾸면 사이트에 반영된다', async ({ page }) => {
    await login(page);
    await page.goto('/admin/texts?lang=ko');
    await page.getByLabel('문구 검색').fill('home.heroTitle');
    const box = page.getByLabel('home.heroTitle', { exact: true });
    await box.fill('E2E 제목 테스트');
    await page.getByRole('button', { name: /바꾼 1개 저장/ }).click();
    await expect(page.getByText('저장했습니다')).toBeVisible();
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('E2E 제목 테스트');

    await page.goto('/admin/texts?lang=ko');
    await page.getByLabel('문구 검색').fill('home.heroTitle');
    await page.getByRole('button', { name: '원래대로' }).first().click();
    await page.getByRole('button', { name: /저장/ }).last().click();
    await expect(page.getByText('저장했습니다')).toBeVisible();
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).not.toContainText('E2E 제목 테스트');
  });

  test('광고를 만들어도 전체 스위치가 꺼져 있으면 사이트에 나오지 않는다', async ({ page }) => {
    await login(page);
    await page.goto('/admin/ads');
    await expect(page.getByText('지금은 광고가 꺼져 있어')).toBeVisible();
    await page.getByRole('button', { name: '+ 새 광고' }).click();
    await page.getByLabel('광고 이름 (관리용)').fill('E2E 배너');
    await page.getByLabel('또는 그림 주소').fill('https://example.com/banner.png');
    await page.getByLabel('누르면 갈 주소').fill('https://example.com');
    await page.getByRole('button', { name: '저장', exact: true }).click();
    await expect(page.getByText('저장했습니다')).toBeVisible();
    await expect(page.getByText('E2E 배너')).toBeVisible();

    await page.goto('/');
    await expect(page.locator('[data-ad-placement]')).toHaveCount(0);

    await page.goto('/admin/ads');
    page.once('dialog', (d) => d.accept());
    await page.getByRole('button', { name: '삭제' }).first().click();
    await expect(page.getByText('E2E 배너')).toHaveCount(0);
  });
});

test.describe('관리자 모바일 화면', () => {
  test('휴대폰에서도 메뉴와 화면이 가로로 넘치지 않는다', async ({ page }) => {
    await login(page);
    await expect(page.getByRole('navigation', { name: '관리자 메뉴' })).toBeVisible();
    for (const p of ['/admin', '/admin/holidays', '/admin/texts', '/admin/travel', '/admin/ads', '/admin/pages', '/admin/account']) {
      await page.goto(p);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, p).toBeLessThanOrEqual(1);
    }
  });
});
