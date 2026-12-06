import { test, expect } from '@playwright/test';
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';

test('customized QR exports, reset and mobile layout', async ({ page }) => {
  await page.goto('/tools/vcard-qr-generator');
  await page.getByLabel('Full name').fill('Test Person');
  await page.getByLabel('Phone number').fill('+919876543210');
  await page.getByLabel('Email address').fill('test@example.com');
  await page.getByRole('button', { name: 'Ocean', exact: true }).click();
  await page.getByLabel('Frame text').fill('CONTACT ME');
  await page.getByRole('tab', { name: 'Logo', exact: true }).click();
  const logo = await sharp({
    create: { width: 80, height: 80, channels: 4, background: '#0f766e' },
  })
    .png()
    .toBuffer();
  await page
    .getByLabel('Upload logo', { exact: false })
    .setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: logo });
  await expect(page.getByAltText('Uploaded QR logo')).toBeVisible();
  await page.getByLabel('Image size', { exact: false }).selectOption('1000');
  await page
    .getByRole('button', { name: 'Generate QR code', exact: true })
    .click();
  await expect(page.getByRole('status')).toContainText('Scan check passed');
  for (const format of ['png', 'svg', 'jpeg']) {
    await page.getByLabel('Download format').selectOption(format);
    const pending = page.waitForEvent('download');
    await page
      .getByRole('button', { name: 'Download QR code', exact: true })
      .click();
    const file = await pending;
    const data = await readFile((await file.path())!);
    const meta = await sharp(data).metadata();
    expect(meta.width).toBe(1000);
    expect(meta.height).toBe(1000);
    if (format === 'svg') expect(data.toString()).toContain('CONTACT ME');
  }
  await page.getByRole('button', { name: 'Reset design', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Download QR code', exact: true }),
  ).toBeDisabled();
  await expect(page.getByLabel('Full name')).toHaveValue('Test Person');
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: 'test-results/qr-mobile.png', fullPage: true });
});
