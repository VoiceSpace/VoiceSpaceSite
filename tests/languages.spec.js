import { test, expect } from '@playwright/test';

const routes = ['/', '/product/', '/product/app/', '/product/bot/', '/product/mobile/', '/product/api/', '/download/'];

test('language switch translates immediately, persists across navigation and reload, and switches back', async ({ page }) => {
  await page.goto('/');
  const language = page.getByRole('combobox', { name: 'Язык сайта' });
  await expect(language).toHaveValue('ru');
  await language.selectOption('en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('VoiceSpace — your voice, ideas, and the possibilities of AI.');
  await expect(page.locator('.hero-typing')).toHaveText('Discover what\nAI can do');
  await expect(page).toHaveTitle('VoiceSpace — just speak');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /local speech recognition/);
  await page.getByRole('button', { name: 'Product', exact: true }).click();
  await page.locator('#products-menu').getByRole('link', { name: 'VoiceSpace Mobile App', exact: true }).click();
  await expect(page).toHaveURL(/\/product\/mobile\/$/);
  await expect(page.locator('.product-art-heading > span').first()).toHaveText("Great ideas\ndon't stand still.");
  await page.reload();
  await expect(page.getByRole('combobox', { name: 'Site language' })).toHaveValue('en');
  await page.getByRole('combobox', { name: 'Site language' }).selectOption('ru');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.getByRole('heading', { name: 'Запись в нужный момент' }).first()).toBeVisible();
  await page.reload();
  await expect(page.getByRole('combobox', { name: 'Язык сайта' })).toHaveValue('ru');
});

for (const width of [360, 768, 1440]) {
  for (const route of routes) {
    test(`English ${route} is translated and fits ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await page.addInitScript(() => localStorage.setItem('voicespace-language', 'en'));
      await page.goto(route);
      if (route === '/download/') await expect(page).toHaveURL(/\/product\/app\/$/);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expect(page.getByRole('combobox', { name: 'Site language' })).toBeVisible();
      expect(await page.locator('body').innerText()).not.toMatch(/[А-Яа-яЁё]/);
      const untranslated = await page.locator('[aria-label], img[alt]').evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label') || node.getAttribute('alt')).filter(text => /[А-Яа-яЁё]/.test(text)));
      expect(untranslated).toEqual([]);
      const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
      expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
      const brand = await page.locator('.site-header .brand').boundingBox();
      const actions = await page.locator('.header-actions').boundingBox();
      expect(brand.x + brand.width).toBeLessThanOrEqual(actions.x);
      expect(actions.x + actions.width).toBeLessThanOrEqual(width);
      if (width < 851) {
        await page.getByRole('button', { name: 'Open menu' }).click();
        await page.getByRole('button', { name: 'Product', exact: true }).click();
      } else {
        await page.getByRole('button', { name: 'Product', exact: true }).click();
      }
      await expect(page.locator('.nav-intro h2')).toHaveText('Your voice becomes text');
      expect(await page.locator('body').innerText()).not.toMatch(/[А-Яа-яЁё]/);
    });
  }
}

test('release buttons and information dialogs are translated in English', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('voicespace-language', 'en'));
  for (const [id, platforms] of [['app', ['macOS', 'Windows']], ['mobile', ['Android', 'iOS']]]) {
    await page.goto(`/product/${id}/`);
    for (const platform of platforms) {
      await expect(page.locator('.page-hero').getByRole('link', { name: `Download for ${platform}`, exact: true })).toHaveAttribute('href', /github\.com\/VoiceSpace\/VoiceSpace\w+\/releases\/download\//);
      await expect(page.locator('.page-hero').getByRole('link', { name: `Release notes for ${platform}` })).toBeVisible();
    }
    await expect(page.locator('.coming-label')).toHaveCount(0);
  }
  await page.locator('.footer-bottom').getByRole('link', { name: 'Privacy policy', exact: true }).click();
  await expect(page).toHaveURL(/\/privacy\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy policy');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('unsupported saved language falls back to Russian', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('voicespace-language', 'invalid'));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.getByRole('combobox', { name: 'Язык сайта' })).toHaveValue('ru');
});

test('language switching works when browser storage is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Storage blocked', 'SecurityError'); } });
  });
  await page.goto('/product/app/');
  await page.getByRole('combobox', { name: 'Язык сайта' }).selectOption('en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.page-lead')).toContainText('Dictate, record meetings');
});
