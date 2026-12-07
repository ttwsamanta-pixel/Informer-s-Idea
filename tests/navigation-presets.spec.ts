import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { resizePresets } from '../src/config/resize-presets';

async function uploadPhoto(page: Page) {
  const data = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 480;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#4166dd';
    ctx.fillRect(0, 0, 640, 480);
    ctx.fillStyle = '#ffb457';
    ctx.fillRect(180, 100, 280, 280);
    return c.toDataURL('image/png').split(',')[1];
  });
  await page.locator('input[type=file]').setInputFiles({
    name: 'photo.png',
    mimeType: 'image/png',
    buffer: Buffer.from(data, 'base64'),
  });
}

test('hover mega menus contain icons and close on leave, switch, scroll, and navigation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  const image = nav.getByRole('button', { name: 'Image Tools', exact: true });
  await image.hover();
  await expect(page.locator('#menu-image')).toBeVisible();
  await expect(page.locator('#menu-image .mega-tool-icon')).toHaveCount(15);
  await expect(image).toHaveAttribute('aria-expanded', 'true');
  await page.screenshot({
    animations: 'disabled',
    path: 'test-results/mega-menu-desktop.png',
  });
  await image.click();
  await page.mouse.move(20, 750);
  await expect(page.locator('#menu-image')).toHaveCount(0);
  await image.hover();
  await nav.getByRole('button', { name: 'PDF Tools', exact: true }).hover();
  await expect(page.locator('#menu-pdf')).toBeVisible();
  await expect(page.locator('#menu-image')).toHaveCount(0);
  await expect(
    nav.getByRole('link', { name: 'All Tools', exact: true }),
  ).toHaveAttribute('href', '/all-tools');
  await expect(
    nav.getByRole('button', { name: 'All Tools', exact: true }),
  ).toHaveCount(0);
  await page.mouse.wheel(0, 500);
  await page.evaluate(() => window.scrollTo(0, 500));
  await expect(page.locator('#menu-pdf')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(500);
  // Return to the top before Playwright scrolls the sticky trigger into view.
  // Otherwise that automatic scroll correctly dismisses the newly opened menu.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await image.hover();
  await page
    .locator('#menu-image')
    .getByRole('link', { name: 'Resize Image' })
    .click();
  await expect(page).toHaveURL(/tools\/resize-image/);
  await expect(page.locator('.mega-panel')).toHaveCount(0);
});

test('keyboard and outside click dismiss menus without leaving them stuck open', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  const trigger = page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('button', { name: 'Image Tools', exact: true });
  await trigger.focus();
  await trigger.press('ArrowDown');
  await expect(page.locator('#menu-image a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#menu-image')).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await trigger.hover();
  await page.mouse.click(20, 750);
  await expect(page.locator('.mega-panel')).toHaveCount(0);
  await trigger.focus();
  await trigger.press('ArrowDown');
  await page
    .getByRole('banner')
    .getByRole('button', { name: 'Search tools', exact: true })
    .focus();
  await expect(page.locator('.mega-panel')).toHaveCount(0);
});

test('compact tool menus share favorites with the directory on desktop and mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const pdfMenu = page.locator('#menu-pdf');
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('button', { name: 'PDF Tools', exact: true })
    .hover();
  await expect(pdfMenu).toBeVisible();
  const bounds = (await pdfMenu.boundingBox())!;
  expect(bounds.width).toBeLessThan(1000);
  expect(bounds.x).toBeGreaterThan(0);
  expect(bounds.x + bounds.width).toBeLessThan(1440);
  await pdfMenu
    .getByRole('button', { name: 'Add to favorites: Merge PDF', exact: true })
    .click();
  await expect(
    pdfMenu.getByRole('button', {
      name: 'Remove from favorites: Merge PDF',
      exact: true,
    }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/all-tools');
  await page.getByLabel('Sort and filter tools').selectOption('favorites');
  await expect(page.locator('.tool-card h3')).toHaveText(['Merge PDF']);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page
    .getByRole('button', { name: 'Show PDF Tools', exact: true })
    .click();
  const mobileGroup = page.locator('#mobile-pdf');
  await mobileGroup
    .getByRole('button', {
      name: 'Remove from favorites: Merge PDF',
      exact: true,
    })
    .click();
  await expect(
    mobileGroup.getByRole('button', {
      name: 'Add to favorites: Merge PDF',
      exact: true,
    }),
  ).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.tool-card')).toHaveCount(0);
});

test('converter menu shortcuts have icons and can be saved and reopened', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/all-tools');
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('button', { name: 'Converter Tools', exact: true })
    .hover();
  const menu = page.locator('#menu-converter');
  await expect(menu).toBeVisible();
  const rows = menu.locator('.menu-tool-row');
  const count = await rows.count();
  expect(count).toBeGreaterThan(30);
  await expect(rows.locator('.mega-tool-icon')).toHaveCount(count);
  await expect(rows.getByRole('button')).toHaveCount(count);
  for (const name of ['Audio Converter', 'MP3 to WAV', 'JPG to PNG']) {
    await menu
      .getByRole('button', { name: 'Add to favorites: ' + name, exact: true })
      .click();
    await expect(
      menu.getByRole('button', {
        name: 'Remove from favorites: ' + name,
        exact: true,
      }),
    ).toHaveAttribute('aria-pressed', 'true');
  }
  await page.getByLabel('Sort and filter tools').selectOption('favorites');
  await expect(page.locator('.tool-card h3')).toHaveText([
    'JPG to PNG',
    'Audio Converter',
    'MP3 to WAV',
  ]);
  await page
    .locator('.tool-card')
    .filter({
      has: page.getByRole('heading', { name: 'MP3 to WAV', exact: true }),
    })
    .getByRole('link')
    .click();
  await expect(page).toHaveURL(/converter-tools\?from=mp3&to=wav/);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page
    .getByRole('button', { name: 'Show Converter Tools', exact: true })
    .click();
  const mobileMenu = page.locator('#mobile-converter');
  await mobileMenu
    .getByRole('button', {
      name: 'Remove from favorites: MP3 to WAV',
      exact: true,
    })
    .click();
  await expect(
    mobileMenu.getByRole('button', {
      name: 'Add to favorites: MP3 to WAV',
      exact: true,
    }),
  ).toHaveAttribute('aria-pressed', 'false');
});

test('YouTube replaces the header CTA with two local channel logos and exact links', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await page.getByRole('button', { name: /YouTube/ }).hover();
  const panel = page.locator('#menu-youtube');
  await expect(panel).toBeVisible();
  await expect(panel.locator('.channel-card')).toHaveCount(2);
  for (const [handle, name] of [
    ['informersidea', "Informer's Idea"],
    ['informersideabangla', "Informer's Idea Bangla"],
  ]) {
    const link = panel.locator(`a[href="https://www.youtube.com/@${handle}"]`);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toContainText(name);
    expect(
      await link
        .locator('img')
        .evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
    ).toBeTruthy();
  }
  await page.screenshot({
    animations: 'disabled',
    path: 'test-results/youtube-dropdown-desktop.png',
  });
  await expect(
    page.locator('header .nav-actions a[href="/all-tools"]'),
  ).toHaveCount(0);
  await expect(
    page
      .locator('footer')
      .getByRole('link', { name: 'All Tools', exact: true }),
  ).toBeVisible();
  await page.mouse.move(20, 750);
  await expect(panel).toHaveCount(0);
});

test('mobile menus support tap, tool expansion, channel links, and small screens', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto('/');
  await page.getByRole('button', { name: /YouTube/ }).tap();
  await expect(page.locator('#menu-youtube')).toBeVisible();
  await page.screenshot({
    animations: 'disabled',
    path: 'test-results/youtube-dropdown-mobile.png',
  });
  await page.getByRole('button', { name: /YouTube/ }).tap();
  await expect(page.locator('#menu-youtube')).toHaveCount(0);
  const header = (await page.locator('.site-header').boundingBox())!;
  expect(header.height).toBe(76);
  const toggle = page.getByRole('button', { name: 'Open navigation' });
  const drawer = page.getByRole('dialog', { name: 'Tool menu' });
  await toggle.tap();
  await expect(drawer).toBeVisible();
  await expect(
    drawer.getByRole('button', { name: 'Close navigation' }),
  ).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(toggle).toBeFocused();
  await toggle.tap();
  await page.touchscreen.tap(383, 200);
  await expect(drawer).toBeHidden();
  await toggle.tap();
  const mobile = page.getByRole('navigation', { name: 'Mobile navigation' });
  await page.screenshot({
    animations: 'disabled',
    path: 'test-results/mobile-menu-drawer.png',
  });
  await mobile
    .getByRole('button', { name: 'Show Image Tools', exact: true })
    .tap();
  await expect(mobile.locator('#mobile-image')).toBeVisible();
  await mobile.getByRole('link', { name: 'Resize Image', exact: true }).tap();
  await expect(page).toHaveURL(/tools\/resize-image/);
  await expect(mobile).toHaveCount(0);
  for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `overflow at ${width}`,
    ).toBeTruthy();
  }
  await context.close();
});

test('each resize preset applies exact dimensions and produces the chosen output size', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/tools/resize-image');
  for (const preset of resizePresets)
    await expect(
      page
        .locator('main')
        .getByRole('button', { name: new RegExp('^' + preset.name + ' ') }),
    ).toBeDisabled();
  await uploadPhoto(page);
  for (const preset of resizePresets) {
    const button = page.locator('main').getByRole('button', {
      name: new RegExp('^' + preset.name + ' '),
    });
    await button.click();
    await expect(page.getByLabel('Width (px)', { exact: true })).toHaveValue(
      String(preset.width),
    );
    await expect(page.getByLabel('Height (px)', { exact: true })).toHaveValue(
      String(preset.height),
    );
    await expect(page.getByLabel('Lock aspect ratio')).not.toBeChecked();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
  }
  await page.getByRole('button', { name: /^PAN Card / }).click();
  await page.screenshot({
    animations: 'disabled',
    path: 'test-results/resize-presets-desktop.png',
    fullPage: true,
  });
  await page.getByRole('button', { name: 'Resize Image', exact: true }).click();
  const download = page.waitForEvent('download');
  await page
    .locator('.result-card')
    .getByRole('button', { name: 'Download', exact: true })
    .click();
  const buffer = await readFile((await (await download).path())!);
  const size = await page.evaluate(async (data) => {
    const bitmap = await createImageBitmap(new Blob([Uint8Array.from(data)]));
    const size = [bitmap.width, bitmap.height];
    bitmap.close();
    return size;
  }, Array.from(buffer));
  expect(size).toEqual([295, 413]);
  await page.getByLabel('Width (px)', { exact: true }).fill('300');
  await expect(page.locator('.resize-preset[aria-pressed=true]')).toHaveCount(
    0,
  );
  await page.getByRole('button', { name: 'Process another / Clear' }).click();
  await expect(page.locator('.resize-preset[aria-pressed=true]')).toHaveCount(
    0,
  );
  await expect(page.getByRole('button', { name: /^PAN Card / })).toBeDisabled();
});

test('header exposes each tool category and keeps informational links in footer', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  const labels = [
    'Image Tools',
    'PDF Tools',
    'Passport Photo',
    'AI Tools',
    'QR Code Tools',
    'Converter Tools',
    'OCR Tools',
    'Utility Tools',
  ];
  await expect(
    nav.locator(':scope > a, :scope > .hover-menu > button'),
  ).toHaveText(['Home', ...labels, 'All Tools']);
  for (const label of labels) {
    await nav.getByRole('button', { name: label, exact: true }).hover();
    await expect(
      page.getByLabel(label + ' menu', { exact: true }),
    ).toBeVisible();
    await expect(
      page
        .getByLabel(label + ' menu', { exact: true })
        .locator('a[href^="/tools/"], a[href^="/converter-tools?"]')
        .first(),
    ).toBeVisible();
  }
  for (const href of ['/blog', '/about', '/contact']) {
    await expect(nav.locator('a[href="' + href + '"]')).toHaveCount(0);
    await expect(page.locator('footer a[href="' + href + '"]')).toBeVisible();
  }
  await nav.getByRole('link', { name: 'All Tools', exact: true }).click();
  await expect(page).toHaveURL(/all-tools/);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Open navigation' }).click();
  const mobile = page.getByRole('navigation', { name: 'Mobile navigation' });
  await expect(
    mobile.locator(':scope > a, .mobile-category-row > a'),
  ).toHaveText(['Home', ...labels, 'All Tools']);
  await expect(
    mobile.locator('a[href="/blog"], a[href="/about"], a[href="/contact"]'),
  ).toHaveCount(0);
});

test('desktop header keeps logo, full navigation and actions on one row', async ({
  page,
}) => {
  await page.goto('/');
  for (const width of [1351, 1440, 1520, 1600, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    const boxes = await page
      .locator(
        '.nav-row > .brand, .nav-row > .desktop-nav, .nav-row > .nav-actions',
      )
      .evaluateAll((elements) =>
        elements.map((el) => {
          const r = el.getBoundingClientRect();
          return { left: r.left, right: r.right, center: r.y + r.height / 2 };
        }),
      );
    expect(
      Math.abs(boxes[0].center - boxes[1].center),
      'same row at ' + width,
    ).toBeLessThan(2);
    expect(
      Math.abs(boxes[1].center - boxes[2].center),
      'actions aligned at ' + width,
    ).toBeLessThan(2);
    expect(boxes[0].right, 'logo fits at ' + width).toBeLessThanOrEqual(
      boxes[1].left,
    );
    expect(boxes[1].right, 'navigation fits at ' + width).toBeLessThanOrEqual(
      boxes[2].left,
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  }
});
