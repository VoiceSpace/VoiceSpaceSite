import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('VoiceSpace — ваш голос, идеи и возможности AI.');
});

for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  test(`layout stays within ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.evaluate(() => document.fonts.ready);
    const sizes = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, document: document.documentElement.scrollWidth }));
    expect(sizes.document).toBeLessThanOrEqual(sizes.viewport);
    for (const id of ['app', 'bot', 'mobile', 'api']) {
      const bounds = await page.locator(`#${id}`).boundingBox();
      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
    }
  });
}

test('desktop sections follow the 1920px Figma dimensions', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.evaluate(() => document.fonts.ready);
  const hero = await page.locator('.hero').boundingBox();
  const intro = await page.locator('.intro-media').boundingBox();
  const app = await page.locator('#app .product-artwork').boundingBox();
  expect(hero.height).toBe(1080);
  expect(intro.y).toBe(1080);
  expect(intro.width).toBeCloseTo(1780, 0);
  expect(intro.height).toBeCloseTo(1001.25, 0);
  expect(app.width).toBe(768);
  expect(app.height).toBe(768);
});

test('hero title is centered in desktop and mobile viewports', async ({ page }) => {
  for (const viewport of [{ width: 1920, height: 1080 }, { width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    const title = await page.locator('#hero-title').boundingBox();
    expect(Math.abs(title.x + title.width / 2 - viewport.width / 2)).toBeLessThan(1);
    expect(Math.abs(title.y + title.height / 2 - viewport.height / 2)).toBeLessThan(1);
  }
});

test('hero deletes and types the next phrase without moving the title or buttons', async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  const title = page.locator('.hero-typing');
  await expect(title).toHaveText('Откройте для себя\nиспользование AI');
  const beforeTitle = await title.boundingBox();
  const beforeActions = await page.locator('.hero-actions').boundingBox();
  await page.clock.runFor(3500);
  expect((await title.textContent()).length).toBeLessThan('Откройте для себя\nиспользование AI'.length);
  await page.clock.runFor(4000);
  await expect(title).toHaveText('Просто говорите.\nVoiceSpace запишет.');
  expect(await title.boundingBox()).toEqual(beforeTitle);
  expect(await page.locator('.hero-actions').boundingBox()).toEqual(beforeActions);
});

test('reduced motion keeps the hero phrase static', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.locator('.hero-typing')).not.toHaveClass(/animated/);
  await page.clock.install();
  await page.clock.runFor(15000);
  await expect(page.locator('.hero-typing')).toHaveText('Откройте для себя\nиспользование AI');
  await expect(page.locator('.hero-typing')).not.toHaveClass(/animated/);
});

test('original Figma product artwork and local videos load', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const product of ['app', 'bot', 'mobile']) {
    const image = page.locator(`#${product} .product-artwork`);
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(node => node.complete && node.naturalWidth)).toBe(1000);
  }
  for (const video of await page.locator('video').all()) {
    await expect.poll(() => video.evaluate(node => node.readyState)).toBeGreaterThanOrEqual(1);
    expect(await video.evaluate(node => node.videoWidth)).toBeGreaterThan(0);
  }
  expect(errors).toEqual([]);
});

test('product menu navigates to a product and closes', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Продукт', exact: true, includeHidden: true });
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#products-menu').getByRole('link', { name: 'VoiceSpace App', exact: true }).click();
  await expect(page).toHaveURL(/\/product\/app\/$/);
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('mobile menu opens and closes after choosing a product', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Открыть меню' }).click();
  await page.getByRole('button', { name: 'Продукт', exact: true }).click();
  await page.locator('#products-menu').getByRole('link', { name: 'VoiceSpace App', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Открыть меню', includeHidden: true })).toHaveAttribute('aria-expanded', 'false');
  await expect(page).toHaveURL(/\/product\/app\/$/);
});

test('header panels switch on hover and support keyboard selection and closing', async ({ page }) => {
  const nav = page.getByRole('navigation', { name: 'Главная навигация' });
  for (const [label, id] of [['Продукт', 'products'], ['Платформы', 'platforms'], ['Разработчик', 'developer'], ['Политика', 'policy']]) {
    await nav.getByRole('button', { name: label, exact: true }).hover();
    await expect(nav.getByRole('button', { name: label, exact: true })).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator(`#${id}-menu`)).toBeVisible();
  }
  await page.keyboard.press('Escape');
  await expect(nav.getByRole('button', { name: 'Политика', exact: true })).toBeFocused();
  await expect(page.locator('.nav-expansion')).not.toBeVisible();
  await nav.getByRole('button', { name: 'Платформы', exact: true }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#platforms-menu').getByRole('link', { name: 'Windows', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/product\/app\/\?platform=Windows$/);
  await expect(page.locator('.page-hero .product-release-actions a').first()).toHaveAttribute('data-platform', 'Windows');
  await nav.getByRole('button', { name: 'Разработчик', exact: true }).hover();
  await page.locator('.nav-scrim').click({ position: { x: 10, y: 600 } });
  await expect(page.locator('.nav-expansion')).not.toBeVisible();
});

test('header hides scrolling down and returns when scrolling up on desktop and mobile', async ({ page }) => {
  const header = page.locator('.site-header');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await expect(header).toBeVisible();
    await page.evaluate(() => scrollTo({ top: 650, behavior: 'instant' }));
    await expect(header).not.toBeVisible();
    await page.evaluate(() => scrollTo({ top: 500, behavior: 'instant' }));
    await expect(header).toBeVisible();
    expect((await header.boundingBox()).y).toBe(0);
    await page.evaluate(() => scrollTo({ top: 750, behavior: 'instant' }));
    await expect(header).not.toBeVisible();
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await expect(header).toBeVisible();
  }
});

test('download banner opens the product before offering the macOS installer', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'userAgentData', { value: { platform: 'macOS' } });
    Object.defineProperty(navigator, 'userAgent', { value: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' });
    Object.defineProperty(navigator, 'maxTouchPoints', { value: 0 });
  });
  await page.reload();
  const trigger = page.locator('.download-actions').getByRole('link', { name: 'Скачать VoiceSpace', exact: true });
  await trigger.click();
  await expect(page).toHaveURL(/\/product\/app\/$/);
  await expect(page.locator('.download-actions a').first()).toHaveAttribute('href', /^https:\/\/github\.com\/VoiceSpace\/VoiceSpaceMacOS\/releases\/download\/.+\.dmg$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('API announces its upcoming availability', async ({ page }) => {
  await page.locator('#api').getByRole('button', { name: 'Начать', exact: true }).click();
  await expect(page).toHaveURL(/\/product\/api\/$/);
  await expect(page.locator('.coming-label')).toContainText('публичный API пока недоступен');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('desktop and mobile platform buttons open the correct download choice', async ({ page }) => {
  for (const [id, platforms] of [['app', ['Windows', 'macOS']], ['mobile', ['Android', 'iOS']]]) {
    for (const platform of platforms) {
      await page.goto('/');
      await page.locator(`#${id}`).getByRole('button', { name: platform, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/product/${id}/\\?platform=${platform}$`));
      await expect(page.locator('.page-hero .product-release-actions a').first()).toHaveAttribute('data-platform', platform);
      await expect(page.getByRole('dialog')).toHaveCount(0);
    }
  }
  await page.goto('/');
  await expect(page.locator('#app')).toContainText('Windows и macOS');
  await expect(page.locator('#mobile')).toContainText('Android и iPhone');
  await expect(page.locator('#api .soon-label')).toHaveText('{ Soon }');
});

test('only the Soon label has a live ASCII effect', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  for (const id of ['app', 'bot', 'mobile']) {
    await expect(page.locator(`#${id} canvas`)).toHaveCount(0);
    await expect(page.locator(`#${id} .product-artwork`)).toHaveCSS('opacity', '1');
  }
  const artwork = page.locator('#api .api-art');
  await artwork.scrollIntoViewIfNeeded();
  await expect(artwork).toHaveClass(/ascii-ready/);
  await expect(artwork.locator('.soon-label')).toHaveCSS('opacity', '0');
  const canvas = artwork.locator('canvas');
  const firstFrame = await canvas.evaluate(node => node.toDataURL());
  await expect.poll(() => canvas.evaluate(node => node.toDataURL())).not.toBe(firstFrame);
  // The canvas draws only the text; the gradient belongs to the card background.
  expect(await canvas.evaluate(node => {
    const ctx = node.getContext('2d');
    return ctx.getImageData(0, 0, 1, 1).data[3];
  })).toBe(0);
  await expect(page.locator('.product-copy ul, .product-eyebrow, .product-note')).toHaveCount(0);
});

test('intro video can be played and paused with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  const video = page.locator('.intro-media video');
  expect(await video.evaluate(node => node.paused)).toBe(true);
  await page.getByRole('button', { name: 'Воспроизвести презентацию' }).click();
  await expect.poll(() => video.evaluate(node => node.paused)).toBe(false);
  await expect(video).not.toHaveAttribute('controls');
  await page.getByRole('button', { name: 'Приостановить презентацию' }).click();
  await expect.poll(() => video.evaluate(node => node.paused)).toBe(true);
  await expect(page.getByRole('button', { name: 'Воспроизвести презентацию' })).toBeVisible();
});

test('hero buttons fade without moving on hover', async ({ page }) => {
  for (const button of await page.locator('.hero-actions .button').all()) {
    const before = await button.boundingBox();
    await button.hover();
    expect(await button.boundingBox()).toEqual(before);
    await expect(button).toHaveCSS('opacity', '0.7');
  }
});

test('intro video automatically loops without sound', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  const video = page.locator('.intro-media video');
  await expect.poll(() => video.evaluate(node => !node.paused && node.muted && node.loop)).toBe(true);
  await video.evaluate(node => { node.currentTime = node.duration - .2; });
  await expect.poll(() => video.evaluate(node => node.currentTime), { timeout: 10000 }).toBeLessThan(2);
  await expect(video).not.toHaveAttribute('controls');
});

test('download card has animated particles instead of a video', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  const card = page.locator('#download');
  await card.scrollIntoViewIfNeeded();
  await expect(card.locator('video')).toHaveCount(0);
  const canvas = card.locator('.download-particles');
  await expect(canvas).toBeVisible();
  const first = (await canvas.screenshot()).toString('base64');
  await expect.poll(async () => (await canvas.screenshot()).toString('base64')).not.toBe(first);
  await expect(card.getByRole('link', { name: 'Скачать VoiceSpace' })).toBeVisible();
  await expect(card.getByRole('link', { name: 'Скачать VoiceSpace' })).toHaveAttribute('href', '/product/app/');
});

test('video lifts and expands as it enters the viewport', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  const stage = page.locator('.intro-stage');
  await expect.poll(() => stage.evaluate(node => Number(getComputedStyle(node).opacity))).toBeLessThan(.5);
  await page.evaluate(() => scrollTo(0, innerHeight));
  await expect(stage).toHaveCSS('opacity', '1');
  await expect(stage).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
});
