import { expect, test } from '@playwright/test';

test.describe('홈 · 기본값', () => {
  test('한국어 기본, 대한민국 올해 공휴일과 달력 표시', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ko');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('전 세계 공휴일');
    const year = new Date().getFullYear();
    await expect(page.getByText(`${year}년 대한민국 공휴일`).first()).toBeVisible();
    await expect(page.getByRole('table').first()).toBeVisible();
  });

  test('연도 이동 버튼 (+1년)', async ({ page }) => {
    await page.goto('/');
    const year = new Date().getFullYear();
    await page.getByRole('link', { name: '다음 연도' }).first().click();
    await expect(page).toHaveURL(new RegExp(`${year + 1}`));
  });
});

test.describe('국가 상세', () => {
  test('/holidays/kr/2027 — 공식 확정 대체공휴일 표시', async ({ page }) => {
    await page.goto('/holidays/kr/2027');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('2027');
    await expect(page.getByText('대체공휴일').first()).toBeVisible();
    await expect(page.getByText('공식 확정').first()).toBeVisible();
  });

  test('먼 미래 연도는 예상 안내 + noindex', async ({ page }) => {
    await page.goto('/holidays/kr/2900');
    await expect(page.getByText('예상 정보').first()).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('공휴일 상세 팝업', async ({ page }) => {
    await page.goto('/holidays/kr/2027');
    await page.getByRole('button', { name: /설날/ }).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('범위 밖 연도는 404', async ({ page }) => {
    const res = await page.goto('/holidays/kr/1999');
    expect(res?.status()).toBe(404);
  });
});

test.describe('검색', () => {
  test('일본어로 검색 → 국가 페이지 이동', async ({ page, isMobile }) => {
    test.skip(isMobile, '모바일은 검색 다이얼로그 경로가 다름');
    await page.goto('/');
    const input = page.getByPlaceholder(/국가명 또는 국가코드/).first();
    await input.fill('日本');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/holidays\/jp\//);
  });
});

test.describe('다국어 · RTL', () => {
  test('아랍어는 dir=rtl', async ({ page }) => {
    await page.goto('/ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  });
  test('영어 페이지', async ({ page }) => {
    await page.goto('/en/holidays/us/2027');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByText('Independence Day').first()).toBeVisible();
  });
});

test.describe('도구 페이지', () => {
  for (const path of ['/compare?c=kr,jp,us', '/golden-week', '/business-days', '/today', '/continents', '/continents/asia', '/calendar', '/favorites', '/about']) {
    test(`${path} 렌더링`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });
  }
});

test.describe('모바일 하단 메뉴', () => {
  test('모바일에서 하단 내비게이션 표시', async ({ page, isMobile }) => {
    test.skip(!isMobile, '모바일 전용');
    await page.goto('/');
    await expect(page.getByRole('navigation', { name: '하단 메뉴' })).toBeVisible();
  });
});

test('내보내기 API: CSV · ICS', async ({ request }) => {
  const csv = await request.get('/api/export/kr/2027?format=csv');
  expect(csv.status()).toBe(200);
  expect(csv.headers()['content-type']).toContain('text/csv');
  const ics = await request.get('/api/export/kr/2027?format=ics');
  expect(await ics.text()).toContain('BEGIN:VCALENDAR');
});
