import { test, expect } from '@playwright/test';

for (const language of ['ru', 'en']) {
  for (const kind of ['privacy', 'terms']) {
    for (const width of [360, 768, 1440]) {
      test(`${kind} ${language} is a standalone responsive page at ${width}px`, async ({ page }) => {
        await page.addInitScript(value => localStorage.setItem('voicespace-language', value), language);
        await page.setViewportSize({ width, height: 1000 });
        await page.goto(`/${kind}/`);
        const title = kind === 'privacy' ? (language === 'en' ? 'Privacy policy' : 'Политика конфиденциальности') : (language === 'en' ? 'Terms of use' : 'Правила использования');
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
        await expect(page).toHaveTitle(`${title} — VoiceSpace`);
        await page.reload();
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
        await expect(page.getByRole('dialog')).toHaveCount(0);
        await expect(page.locator('.legal-header a[href="mailto:redjexs@gmail.com"]')).toBeVisible();
        const size = await page.evaluate(() => ({ width: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
        expect(size.content).toBeLessThanOrEqual(size.width);
        if (language === 'en') expect(await page.locator('.legal-page').innerText()).not.toMatch(/[А-Яа-яЁё]/);
        await page.locator('.legal-contents a').last().click();
        await expect(page).toHaveURL(/#section-\d+$/);
        await expect(page.locator('.legal-body section').last()).toBeInViewport();
        if (kind === 'privacy') {
          await expect(page.locator('.legal-body')).toContainText('whisper-large-v3-turbo');
          await expect(page.locator('.legal-body')).toContainText('localStorage');
          await expect(page.locator('.legal-body')).toContainText(language === 'en' ? 'not end-to-end encryption' : 'не сквозное шифрование');
        }
      });
    }
  }
}

test('policy menu and footer open documents instead of popups', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Политика', exact: true }).click();
  await page.locator('#policy-menu').getByRole('link', { name: 'Политика конфиденциальности', exact: true }).click();
  await expect(page).toHaveURL(/\/privacy\/$/);
  await page.locator('.legal-tabs').getByRole('link', { name: 'Правила использования', exact: true }).click();
  await expect(page).toHaveURL(/\/terms\/$/);
  await page.locator('.footer-bottom').getByRole('link', { name: 'Политика конфиденциальности', exact: true }).click();
  await expect(page).toHaveURL(/\/privacy\/$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
