import { test, expect } from '@playwright/test';
import { detectPlatform, productPath } from '../src/releases.js';

const devices = [
  ['Windows', 'Win32', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 0, 'app', 'VoiceSpacePC'],
  ['macOS', 'MacIntel', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0, 'app', 'VoiceSpaceMacOS'],
  ['Android', 'Linux armv8l', 'Mozilla/5.0 (Linux; Android 15; Pixel 9)', 5, 'mobile', 'VoiceSpaceAndroid'],
  ['iOS', 'iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 5, 'mobile', 'VoiceSpaceIOS'],
  ['iPadOS', 'MacIntel', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)', 5, 'mobile', 'VoiceSpaceIOS'],
];

for (const [name, platform, userAgent, maxTouchPoints, id, repo] of devices) {
  test(`${name}: home -> detected product -> matching download and release notes`, async ({ page }) => {
    await page.addInitScript(device => {
      for (const key of ['platform', 'userAgent', 'maxTouchPoints']) Object.defineProperty(navigator, key, { value: device[key], configurable: true });
      Object.defineProperty(navigator, 'userAgentData', { value: undefined, configurable: true });
    }, { platform, userAgent, maxTouchPoints });
    await page.goto('/');
    await page.locator('.hero-actions').getByRole('button', { name: 'Скачать', exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/product/${id}/$`));
    const group = page.locator('.page-hero .platform-release').first();
    const primary = group.locator('[data-platform]');
    const url = new URL(await primary.getAttribute('href'));
    const [, owner, repository, section, action, tag, filename] = url.pathname.split('/');
    expect([url.origin, owner, repository, section, action]).toEqual(['https://github.com', 'VoiceSpace', repo, 'releases', 'download']);
    await expect(group.locator('.release-notes')).toHaveAttribute('href', `https://github.com/VoiceSpace/${repo}/releases/tag/${tag}`);
    await page.route(url.href, route => route.fulfill({ headers: { 'Content-Disposition': `attachment; filename="${filename}"` }, body: 'download' }));
    const downloaded = page.waitForEvent('download');
    await primary.click();
    expect((await downloaded).suggestedFilename()).toBe(filename);
    await expect(page).toHaveURL(new RegExp(`/product/${id}/$`));
  });
}

test('platform detection uses client hints and handles unsupported devices without inventing a platform', () => {
  expect(detectPlatform({ userAgentData: { platform: 'Windows' } })).toBe('Windows');
  expect(detectPlatform({ userAgentData: { platform: 'Android' } })).toBe('Android');
  expect(detectPlatform({ userAgent: 'Linux x86_64', platform: 'Linux' })).toBeNull();
  expect(detectPlatform({})).toBeNull();
  expect(productPath(null)).toBe('/product/');
});

test('unsupported Linux device gets the product overview rather than the wrong download', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'platform', { value: 'Linux x86_64' });
    Object.defineProperty(navigator, 'userAgent', { value: 'Mozilla/5.0 (X11; Linux x86_64)' });
    Object.defineProperty(navigator, 'userAgentData', { value: undefined });
  });
  await page.goto('/');
  await page.locator('.header-download').click();
  await expect(page).toHaveURL(/\/product\/$/);
  await expect(page.locator('.product-catalog')).toBeVisible();
});
