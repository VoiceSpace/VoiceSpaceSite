import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

for (const width of [360, 390, 768, 1024, 1440]) {
  test(`no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const sizes = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }));
    expect(sizes.document).toBeLessThanOrEqual(sizes.viewport);
    expect(sizes.body).toBeLessThanOrEqual(sizes.viewport);
  });
}

test('mobile navigation opens and closes on link selection', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const toggle = page.getByRole('button', { name: 'Открыть меню' });
  await toggle.click();
  await expect(page.getByRole('button', { name: 'Закрыть меню' })).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('navigation').getByRole('link', { name: 'Возможности' }).click();
  await expect(page.getByRole('button', { name: 'Открыть меню' })).toHaveAttribute('aria-expanded', 'false');
  await expect(page).toHaveURL(/#features$/);
});

test('preview searches, handles empty results, and selects recordings', async ({ page }) => {
  const preview = page.locator('.app-preview').first();
  const search = preview.getByRole('textbox', { name: 'Поиск по записям' });
  await search.fill('проект');
  await expect(preview.locator('.recording-item')).toHaveCount(1);
  await preview.locator('.recording-item').click();
  await expect(preview.getByRole('heading', { name: 'Обсуждение нового проекта' })).toBeVisible();
  await search.fill('no-matching-recording');
  await expect(preview.getByText('Ничего не найдено')).toBeVisible();
  await expect(preview.locator('.recording-item')).toHaveCount(0);
  await search.fill('');
  await expect(preview.locator('.recording-item')).toHaveCount(3);
});

test('preview copies and exports actual transcript text', async ({ page }) => {
  const preview = page.locator('.app-preview').first();
  await preview.getByRole('button', { name: 'Копировать транскрипцию' }).click();
  await expect(preview.getByText('Скопировано', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Иногда хорошая идея');
  const downloadPromise = page.waitForEvent('download');
  await preview.getByRole('button', { name: 'Экспорт' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('VoiceSpace-demo.txt');
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  expect(Buffer.concat(chunks).toString('utf8')).toContain('Иногда хорошая идея');
});

test('dictation switches view and can return to recordings', async ({ page }) => {
  const preview = page.locator('.app-preview').first();
  await preview.getByRole('button', { name: 'Диктовка', exact: true }).click();
  await expect(preview.getByRole('heading', { name: 'Мысль → текст' })).toBeVisible();
  await preview.getByRole('button', { name: /Мои записи/ }).click();
  await expect(preview.getByRole('heading', { name: 'Идея, которую стоит сохранить' })).toBeVisible();
});

test('FAQ toggles with only one answer expanded', async ({ page }) => {
  const first = page.getByRole('button', { name: 'Что умеет VoiceSpace?' });
  const second = page.getByRole('button', { name: 'Моё аудио отправляется на сервер?' });
  await expect(first).toHaveAttribute('aria-expanded', 'true');
  await second.click();
  await expect(second).toHaveAttribute('aria-expanded', 'true');
  await expect(first).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#faq-1')).toBeVisible();
  await second.click();
  await expect(page.locator('#faq-1')).toBeHidden();
});

test('download modal traps focus, changes platform, and restores focus on Escape', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Скачать', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog');
  const close = dialog.getByRole('button', { name: 'Закрыть', exact: true });
  await expect(close).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('link', { name: 'Попробовать веб-превью' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await dialog.getByRole('button', { name: 'Windows', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Windows', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(dialog.locator('.release-note')).toContainText('для Windows');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('platform tabs switch previews and support keyboard navigation', async ({ page }) => {
  const phone = page.getByRole('tab', { name: 'Телефон' });
  await phone.click();
  await expect(phone).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toHaveClass('device-stage mobile');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('tab', { name: 'Планшет' })).toBeFocused();
  await expect(page.getByRole('tabpanel')).toHaveClass('device-stage tablet');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('tab', { name: 'Компьютер' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toHaveClass('device-stage desktop');
});

test('capture desktop and mobile screenshots', async ({ page }) => {
  await page.screenshot({ path: '/private/var/folders/1t/z08gfr0d27j95dycx3kspc_80000gq/T/opencode/voicespace-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: '/private/var/folders/1t/z08gfr0d27j95dycx3kspc_80000gq/T/opencode/voicespace-mobile.png', fullPage: true });
});
