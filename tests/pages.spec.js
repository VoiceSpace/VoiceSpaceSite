import { test, expect } from '@playwright/test';

const routes = [
  ['/product/', /Один голос/],
  ['/product/app/', 'VoiceSpace App'],
  ['/product/bot/', 'VoiceSpace Bot'],
  ['/product/mobile/', 'VoiceSpace Mobile App'],
  ['/product/api/', 'VoiceSpace API'],
];
const products = [['app', 'VoiceSpace App'], ['bot', 'VoiceSpace Bot'], ['mobile', 'VoiceSpace Mobile App'], ['api', 'VoiceSpace API ( Скоро )']];

for (const [id] of products) {
  test(`${id} detail has a minimal layout and inset black preview`, async ({ page }) => {
    await page.goto(`/product/${id}/`);
    await expect(page.locator('.page-subnav, .product-statement, .getting-started, .related-products')).toHaveCount(0);
    await expect(page.locator('.product-detail > .page-hero .page-eyebrow')).toHaveCount(0);
    await expect(page.locator('.detail-feature').first()).toHaveCSS('border-top-width', '0px');
    await expect(page.locator('.product-hero-art')).toHaveCSS('background-color', 'rgb(0, 0, 0)');
    await expect(page.locator('.art-wordmark')).toHaveText('VoiceSpace');
    await expect(page.locator('.art-wordmark img')).toHaveCount(1);
    const hero = await page.locator('.product-hero-art').boundingBox();
    const card = await page.locator('.product-hero-image').boundingBox();
    const inset = hero.x + hero.width - card.x - card.width;
    expect(inset).toBeGreaterThan(25);
    expect(Math.abs(card.y - hero.y - inset)).toBeLessThan(2);
    expect(Math.abs(hero.y + hero.height - card.y - card.height - inset)).toBeLessThan(2);
  });
}

test('product preview follows the mouse, resets, and respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/product/app/');
  const hero = page.locator('.product-hero-art');
  await hero.scrollIntoViewIfNeeded();
  await expect(page.locator('.product-hero-wrap')).not.toHaveClass(/page-reveal-pending/);
  await hero.hover({ position: { x: 100, y: 100 } });
  await expect.poll(() => hero.evaluate(node => node.style.getPropertyValue('--card-x'))).not.toBe('');
  await page.mouse.move(0, 0);
  await expect.poll(() => hero.evaluate(node => node.style.getPropertyValue('--card-x'))).toBe('');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await hero.hover({ position: { x: 100, y: 100 } });
  await expect(page.locator('.product-hero-image')).toHaveCSS('transform', 'none');
  expect(await hero.evaluate(node => node.style.getPropertyValue('--card-x'))).toBe('');
});

for (const [route, heading] of routes) {
  test(`${route} loads directly, refreshes, and retains the shared ending`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const response = await page.goto(route);
    expect(response.ok()).toBe(true);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await page.reload();
    await expect(page).toHaveURL(new RegExp(`${route}$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page.locator('main > :last-child')).toHaveClass('download-section');
    await expect(page.locator('.download-banner')).toHaveCount(1);
    await expect(page.locator('.download-banner .download-particle-container')).toHaveCount(1);
    await expect(page.locator('.download-banner video')).toHaveCount(0);
    await expect(page.locator('.site-footer')).toHaveCount(1);
    expect(await page.locator('.download-section').evaluate(node => Boolean(node.parentElement.nextElementSibling?.matches('.site-footer')))).toBe(true);
    await expect(page.locator('a[href^="/download/"]')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  for (const width of [360, 390, 768, 1440]) {
    test(`${route} has no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const sizes = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, document: document.documentElement.scrollWidth }));
      expect(sizes.document).toBeLessThanOrEqual(sizes.viewport);
      for (const selector of ['.page-hero', '.download-banner', '.site-footer']) {
        const bounds = await page.locator(selector).boundingBox();
        expect(bounds.x).toBeGreaterThanOrEqual(0);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
      }
    });
  }
}

for (const width of [390, 1440]) {
  test(`product menu links and header download navigate at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const [id, name] of products) {
      await page.goto('/');
      if (width < 851) await page.getByRole('button', { name: 'Открыть меню' }).click();
      await page.getByRole('button', { name: 'Продукт', exact: true }).click();
      const link = page.locator('#products-menu').getByRole('link', { name, exact: true });
      if (id === 'bot') {
        await expect(link).toHaveAttribute('href', 'https://t.me/VoiceSpaceRobot');
        continue;
      }
      await expect(link).toHaveAttribute('href', `/product/${id}/`);
      await link.click();
      await expect(page).toHaveURL(new RegExp(`/product/${id}/$`));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name.replace(' ( Скоро )', ''));
      await expect(page.locator('.nav-expansion')).not.toBeVisible();
    }
    await page.locator('.header-download').click();
    await expect(page).toHaveURL(/\/product\/app\/$/);
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
}

test('overview links lead to product details and directly to Telegram for the bot', async ({ page }) => {
  await page.goto('/product/');
  for (const [id] of products) await expect(page.locator(`.product-catalog a[href="${id === 'bot' ? 'https://t.me/VoiceSpaceRobot' : `/product/${id}/`}"]`)).toHaveCount(3);
});

test('old download route redirects to the detected product instead of showing a download menu', async ({ page }) => {
  await page.goto('/download/');
  await expect(page).toHaveURL(/\/product\/app\/$/);
  await expect(page.locator('.download-tabs, .download-dialog, .downloads-page')).toHaveCount(0);
});

for (const platform of ['macOS', 'Windows', 'Android', 'iOS']) {
  test(`${platform} legacy download link keeps the manual choice and file type`, async ({ page }) => {
    const extensions = { macOS: '.dmg', Windows: '.exe', Android: '.apk', iOS: '.ipa' };
    const product = ['macOS', 'Windows'].includes(platform) ? 'app' : 'mobile';
    await page.goto(`/download/?platform=${platform}`);
    await expect(page).toHaveURL(new RegExp(`/product/${product}/\\?platform=${platform}$`));
    const primary = page.locator('.page-hero .product-release-actions a').first();
    const href = await primary.getAttribute('href');
    expect(href.endsWith(extensions[platform])).toBe(true);
    await expect(primary).toHaveAttribute('data-platform', platform);
    await page.locator('.header-download').click();
    await expect(page).toHaveURL(new RegExp(`platform=${platform}#download$`));
    await expect(page.locator('#download [data-platform]').first()).toHaveAttribute('href', href);
    await expect(page.locator('.coming-label')).toHaveCount(0);
  });
}

test('footer and header offer all platforms independently of the current device', async ({ page }) => {
  await page.goto('/product/api/');
  await expect(page.locator('.page-hero a')).toHaveAttribute('href', 'https://github.com/VoiceSpace');
  await expect(page.locator('.footer-bottom a', { hasText: 'Исходный код сайта' })).toHaveAttribute('href', 'https://github.com/VoiceSpace/VoiceSpaceSite');
  await page.getByRole('button', { name: 'Платформы', exact: true }).click();
  await expect(page.locator('.nav-overview')).toHaveAttribute('href', '/product/#platforms');
  await page.keyboard.press('Escape');
  await page.locator('footer').getByText('Выбрать платформу').click();
  await expect(page.locator('#platforms')).toBeInViewport();
  await expect(page.locator('#platforms a')).toHaveText(['Windows', 'macOS', 'Android', 'iOS']);
  await page.locator('#platforms').getByText('iOS').click();
  await expect(page.locator('.page-hero [data-platform]').first()).toHaveAttribute('data-platform', 'iOS');
});

test('Telegram actions use the actual bot URL, not placeholder downloads', async ({ page }) => {
  for (const route of ['/product/bot/', '/']) {
    await page.goto(route);
    const actions = page.getByRole('link', { name: 'Открыть в Telegram' });
    expect(await actions.count()).toBeGreaterThan(0);
    for (const link of await actions.all()) {
      await expect(link).toHaveAttribute('href', 'https://t.me/VoiceSpaceRobot');
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noreferrer/);
    }
  }
});
