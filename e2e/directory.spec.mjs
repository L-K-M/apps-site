import { expect, test } from '@playwright/test';

const FONTS = { HEADINGS: 'C64 Keyboard', WORDMARK: 'Pirata One', TEXT: 'Instrument Sans' };
const FONT_CONTENT_TYPE = 'font/woff2';
const PLATFORM_ICON_CONTENT_TYPE = 'image/svg+xml';
const HTTP_OK = 200;
const HTTP_NOT_FOUND = 404;
const WHITE_BACKGROUND = 'rgb(255, 255, 255)';
const STARTER_APP_COUNT = 95;
// 1248 px gives the narrowest four-column cards (260 px); 320 px the narrowest phone.
const TIGHT_HEADER_VIEWPORTS = [{ width: 1248, height: 1000 }, { width: 320, height: 800 }];
// Has an icon, which only its detail page shows.
const ICON_APP_NAME = 'BootCaptain';
const LONG_APP_NAME = 'VeryLongApplicationNameWithoutWordBreaks'.repeat(4);

async function expectBundledFonts(page, families = [FONTS.HEADINGS, FONTS.TEXT]) {
  const typography = await page.evaluate(async () => {
    await document.fonts.ready;
    return {
      loaded: [...document.fonts].filter((font) => font.status === 'loaded').map((font) => font.family.replace(/['"]/g, '')),
      heading: getComputedStyle(document.querySelector('.card-heading h2, .detail-title h1')).fontFamily,
      text: getComputedStyle(document.body).fontFamily,
    };
  });
  expect(typography.loaded).toEqual(expect.arrayContaining(families));
  expect(typography.heading).toContain(FONTS.HEADINGS);
  expect(typography.text).toContain(FONTS.TEXT);
}

async function expectRenderedPlatformIcons(page) {
  const icons = page.locator('.platform-icon');
  await expect(icons.first()).toBeVisible();

  // An SVG wrapper can be visible even when its external symbol failed to load.
  await expect.poll(() => icons.evaluateAll((elements) => elements.every((icon) => {
    const box = icon.getBBox();
    return box.width > 0 && box.height > 0;
  }))).toBe(true);
}

test('renders all apps, local screenshots, and a responsive directory', async ({ page }, testInfo) => {
  const errors = [];
  const fontResponses = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.request().resourceType() !== 'font') return;
    fontResponses.push({ url: response.url(), status: response.status(), type: response.headers()['content-type'] });
  });
  await page.route('**/*', (route) => {
    if (new URL(route.request().url()).origin !== 'http://127.0.0.1:4173') return route.abort();
    return route.continue();
  });

  const iconResponse = page.waitForResponse('**/assets/icons/platforms.svg');
  await page.goto('./');
  const sprite = await iconResponse;
  expect(sprite.status()).toBe(HTTP_OK);
  expect(sprite.headers()['content-type']).toBe(PLATFORM_ICON_CONTENT_TYPE);
  await expectBundledFonts(page, Object.values(FONTS));
  expect(fontResponses).toHaveLength(Object.keys(FONTS).length);
  for (const response of fontResponses) {
    expect(new URL(response.url).pathname).toMatch(/^\/catalogue\/assets\/fonts\//);
    expect(response.status).toBe(HTTP_OK);
    expect(response.type).toBe(FONT_CONTENT_TYPE);
  }
  await expect(page.getByRole('heading', { name: 'Cabinet of Curiosities', exact: true })).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.wordmark')).fontFamily)).toContain(FONTS.WORDMARK);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe(WHITE_BACKGROUND);
  const mirio = page.locator('[data-app]').filter({ has: page.getByRole('heading', { name: 'Mirio', exact: true }) });
  await expect(mirio).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Dwindle', exact: true })).toBeVisible();
  const defaultCount = await page.locator('[data-app]:not([data-maturity=experimental])').count();
  await expect(page.locator('[data-result-count]')).toHaveText(`${defaultCount} apps`);
  await page.getByRole('combobox', { name: 'Maturity', exact: true }).selectOption('all');
  await page.reload();
  await expectRenderedPlatformIcons(page);
  await expect(mirio.locator('.app-meta').getByRole('img', { name: 'Web', exact: true })).toBeVisible();
  const baegun = page.locator('[data-app]').filter({ has: page.getByRole('heading', { name: 'Baegun', exact: true }) });
  for (const platform of ['Linux', 'macOS', 'Windows']) await expect(baegun.locator('.app-meta').getByRole('img', { name: platform, exact: true })).toBeVisible();
  const name = mirio.getByRole('heading');
  const status = mirio.locator('.card-heading .app-status');
  await expect(status).toHaveText('Experimental');
  const nameBox = await name.boundingBox();
  const statusBox = await status.boundingBox();
  expect(statusBox.x).toBeGreaterThanOrEqual(nameBox.x + nameBox.width);
  await expect(page.locator('[data-app]:visible')).toHaveCount(STARTER_APP_COUNT);
  await expect(page.getByRole('heading', { name: 'Bookfeed.io', exact: true })).toBeVisible();
  for (const name of ['Bookfeed.io', 'Shutterweave']) {
    await expect(page.getByRole('link', { name: `View ${name}`, exact: true })).toBeVisible();
  }
  await expect(page.getByRole('heading', { name: 'Leaflit', exact: true })).toBeVisible();
  for (const name of ['Charms', 'DeviceControlDoctor', 'Earnest', 'Glims', 'Murten Utilities', 'Toolchord']) {
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  }
  await expect(page.locator('[data-result-count]')).toHaveText(`${STARTER_APP_COUNT} apps`);
  if (testInfo.project.name === 'desktop') {
    const first = await page.locator('[data-app]').nth(0).boundingBox();
    const second = await page.locator('[data-app]').nth(1).boundingBox();
    expect(first.y).toBe(second.y);
    expect(second.x).toBeGreaterThan(first.x);
  }
  for (const image of await page.locator('img').all()) await image.scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator('img').evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0))).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: `test-results/directory-${testInfo.project.name}.png`, fullPage: true });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `test-results/preview-${testInfo.project.name}.png` });
  expect(errors).toEqual([]);
});

test('keeps card title words intact at tight grid widths', async ({ page }, testInfo) => {
  await page.goto('./?maturity=all');
  await expectBundledFonts(page, Object.values(FONTS));

  for (const viewport of TIGHT_HEADER_VIEWPORTS) {
    await page.setViewportSize(viewport);
    for (const name of [ICON_APP_NAME, 'ImageContentDetector']) {
      const title = page.getByRole('heading', { name, exact: true }).getByRole('link');
      const lines = await title.evaluate((link) => {
        const range = document.createRange();
        range.selectNodeContents(link);
        return range.getClientRects().length;
      });
      expect(lines, `${name} at ${viewport.width}px`).toBe(1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const card = page.locator('[data-app]').filter({ has: page.getByRole('heading', { name: ICON_APP_NAME, exact: true }) });
    await card.screenshot({ path: `test-results/tight-header-${testInfo.project.name}-${viewport.width}.png` });
  }

  // Exceptionally long names must still wrap within the card.
  const card = page.locator('[data-app]').filter({ has: page.getByRole('heading', { name: ICON_APP_NAME, exact: true }) });
  const title = card.getByRole('heading').getByRole('link');
  await title.evaluate((link, name) => { link.textContent = name; }, LONG_APP_NAME);
  const longHeading = page.getByRole('heading', { name: LONG_APP_NAME, exact: true });
  const longCard = page.locator('[data-app]').filter({ has: longHeading });
  const cardBox = await longCard.boundingBox();
  const headingBox = await longHeading.boundingBox();
  expect(headingBox.x + headingBox.width).toBeLessThanOrEqual(cardBox.x + cardBox.width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

// Icons took room from card names, splitting words such as BootCaptain.
test('shows app icons on detail pages only', async ({ page }) => {
  await page.goto('./?maturity=all');
  await expect(page.locator('[data-app] .app-icon')).toHaveCount(0);

  await page.getByRole('heading', { name: ICON_APP_NAME, exact: true }).getByRole('link').click();
  await expect(page.locator('.detail-title .app-icon')).toBeVisible();
});

test('combines search, category, platform and maturity; clears zero results', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('searchbox', { name: 'Search apps' }).fill('Mirio');
  await page.getByRole('combobox', { name: 'Platform', exact: true }).selectOption('web');
  await page.getByRole('combobox', { name: 'Maturity', exact: true }).selectOption('experimental');

  await page.getByRole('combobox', { name: 'Category', exact: true }).selectOption('Games');

  await expect(page.locator('[data-app]:visible')).toHaveCount(1);
  await expect(page.locator('[data-result-count]')).toHaveText('1 app');
  expect(new URL(page.url()).searchParams.get('category')).toBe('Games');
  await page.reload();
  await expect(page.locator('[data-app]:visible')).toHaveCount(1);

  await page.getByRole('searchbox').fill('nothing-matches-this');
  await expect(page.getByRole('heading', { name: 'No matching apps' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters', exact: true }).click();
  await expect(page.locator('[data-app][data-maturity=experimental]:visible')).toHaveCount(0);
  await expect(page.locator('[data-app]:visible').first()).toBeVisible();
  expect(new URL(page.url()).searchParams.has('maturity')).toBe(false);
  await expect(page.getByRole('searchbox')).toBeFocused();
});

test('returns to the default directory filters from the title link', async ({ page }) => {
  await page.goto('./?q=Mirio&category=Games&platform=web&maturity=all');
  await expect(page.getByRole('heading', { name: 'Mirio', exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'Cabinet of Curiosities', exact: true }).click();

  await expect(page).toHaveURL(/\/catalogue\/$/);
  await expect(page.getByRole('searchbox', { name: 'Search apps' })).toHaveValue('');
  await expect(page.getByRole('combobox', { name: 'Category', exact: true })).toHaveValue('');
  await expect(page.getByRole('combobox', { name: 'Platform', exact: true })).toHaveValue('');
  await expect(page.getByRole('combobox', { name: 'Maturity', exact: true })).toHaveValue('');
  await expect(page.locator('[data-app][data-maturity=experimental]:visible')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Dwindle', exact: true })).toBeVisible();
});

test('credits original projects on app cards and detail pages', async ({ page }) => {
  await page.goto('./?maturity=all');
  const card = (name) => page.locator('[data-app]').filter({ has: page.getByRole('heading', { name, exact: true }) });
  await expect(card('RelayBar Scion').getByText('Fork of lx2026/RelayBar', { exact: true })).toBeVisible();
  await expect(card('Meltorama 2000').getByText("Rebuild of Kai's Power GOO", { exact: true })).toBeVisible();
  await expect(card('Hoarder (mirror)').getByText('Mirror of Karakeep (formerly Hoarder)', { exact: true })).toBeVisible();
  await expect(card('Glims').getByText('New interface for GIMP', { exact: true })).toBeVisible();
  await expect(card('Bookfeed.io').locator('.app-origin')).toHaveCount(0);

  await page.getByRole('searchbox', { name: 'Search apps' }).fill('DragThing');
  await expect(card('TopDrawer').getByText('Rebuild of DragThing', { exact: true })).toBeVisible();
  await card('TopDrawer').getByRole('link', { name: 'TopDrawer', exact: true }).click();
  await expect(page.locator('.detail-heading .app-origin')).toHaveText('Rebuild of DragThing');
  await expect(page.getByRole('link', { name: 'DragThing', exact: true })).toHaveAttribute('href', 'https://www.dragthing.com/');
});

test('finds all four Hauntware apps and browser/watch targets', async ({ page }) => {
  await page.goto('./?q=Hauntware&maturity=all');
  await expect(page.locator('[data-app]:visible')).toHaveCount(4);
  for (const name of ['Séance', 'Poltergeist', 'Planchette', 'Klabautermann']) await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();

  await page.getByRole('heading', { name: 'Poltergeist', exact: true }).getByRole('link').click();
  await expect(page.getByRole('link', { name: 'Source code' })).toHaveAttribute('href', 'https://github.com/L-K-M/Hauntware/tree/main/poltergeist');
  await expect(page.getByRole('link', { name: 'Downloads' })).toHaveAttribute('href', 'https://github.com/L-K-M/Hauntware/releases/latest');
  await page.getByRole('link', { name: 'All apps' }).click();

  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await page.getByRole('combobox', { name: 'Platform', exact: true }).selectOption('pebble');
  await expect(page.locator('[data-app]:visible')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Game & Pebble', exact: true })).toBeHidden();
  await page.getByRole('combobox', { name: 'Maturity', exact: true }).selectOption('all');
  await expect(page.locator('[data-app]:visible')).toHaveCount(2);
  await expect(page.getByRole('heading', { name: 'Game & Pebble', exact: true })).toBeVisible();
  await page.getByRole('combobox', { name: 'Platform', exact: true }).selectOption('firefox');
  await expect(page.getByRole('heading', { name: 'Danvers', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'RSS Spy', exact: true })).toBeVisible();
});

test('maturity filters distinguish usable and polished apps', async ({ page }) => {
  await page.goto('./?q=Jetty&maturity=polished');
  await expect(page.locator('[data-app]:visible')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Jetty', exact: true })).toBeVisible();
  await page.getByRole('searchbox').fill('LogBop');
  await expect(page.locator('[data-app]:visible')).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Maturity', exact: true }).selectOption('usable');
  await expect(page.getByRole('heading', { name: 'LogBop', exact: true })).toBeVisible();
});

test('uses the selected platform rating for BangniDraw', async ({ page }) => {
  await page.goto('./?q=BangniDraw&platform=android');
  const card = page.locator('[data-app]').filter({ hasText: '帮你Draw' });
  const stage = page.getByRole('combobox', { name: 'Maturity', exact: true });
  const platform = page.getByRole('combobox', { name: 'Platform', exact: true });

  await expect(card).toBeVisible();
  await expect(card.locator('.app-status')).toHaveText('Polished');
  for (const desktop of ['macos', 'linux']) {
    await platform.selectOption(desktop);
    await expect(card).toBeHidden();
  }
  await stage.selectOption('experimental');
  await expect(card).toBeVisible();
  await expect(card.locator('.app-status')).toHaveText('Experimental');
  await stage.selectOption('all');
  await expect(card.locator('.app-status')).toHaveText('Experimental');
  await platform.selectOption('android');
  await expect(card.locator('.app-status')).toHaveText('Polished');
});

test('hidden metadata is absent from the directory, export and detail routes', async ({ page, request }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Hidden fixture app', exact: true })).toHaveCount(0);
  await expect(page.getByRole('combobox', { name: 'Category' }).locator('option', { hasText: 'Hidden fixture category' })).toHaveCount(0);
  const exported = await request.get('apps.json');
  expect(await exported.text()).not.toContain('hidden-fixture');
  const detail = await request.get('apps/hidden-fixture');
  expect(detail.status()).toBe(HTTP_NOT_FOUND);
  await page.getByRole('searchbox').fill('Hidden fixture');
  await expect(page.locator('[data-result-count]')).toHaveText('0 apps');
});

test('detail pages and screenshots work under a subpath', async ({ page }, testInfo) => {
  await page.goto('./?q=Dwindle');
  const title = page.getByRole('heading', { name: 'Dwindle', exact: true }).getByRole('link');
  await expect(title).toHaveAttribute('href', 'apps/dwindle');
  await expect(page.getByRole('link', { name: 'View Dwindle', exact: true })).toHaveAttribute('href', 'apps/dwindle');
  await title.click();
  await expect(page).toHaveURL(/\/catalogue\/apps\/dwindle$/);
  await expect(page.getByRole('heading', { name: 'Dwindle', exact: true })).toBeVisible();
  await expect(page.locator('.detail-title .app-status')).toHaveText('Polished');
  await expect(page.locator('.maturity-note')).toContainText('Author assessment.');
  await expectBundledFonts(page);
  await expect(page.locator('.detail-facts').getByRole('img', { name: 'Web', exact: true })).toBeVisible();
  await expectRenderedPlatformIcons(page);
  await expect(page.getByRole('link', { name: 'Open website' })).toHaveAttribute('href', 'https://dwindle.ch');
  await expect(page.getByRole('link', { name: 'Downloads' })).toHaveCount(0);
  await expect(page.locator('.gallery img')).toHaveCount(2);
  await expect.poll(() => page.locator('.gallery img').evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0))).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: `test-results/detail-${testInfo.project.name}.png` });
  await page.getByRole('link', { name: 'All apps' }).click();
  await expect(page.locator('[data-app][data-maturity=experimental]:visible')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Dwindle', exact: true })).toBeVisible();
});

test('HTML remains usable with JavaScript disabled', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(baseURL);
  await expect(page.locator('[data-app]')).toHaveCount(STARTER_APP_COUNT);
  await expect(page.locator('[data-app][data-maturity=experimental]:visible')).toHaveCount(0);
  await expect(page.getByRole('searchbox')).toBeHidden();
  await expect(page.locator('.carnival')).toBeHidden();
  await page.getByRole('heading', { name: 'Jetty', exact: true }).getByRole('link').click();
  await expect(page.getByRole('heading', { name: 'Jetty', exact: true })).toBeVisible();
  await expect(page.locator('.detail-facts').getByRole('img', { name: 'macOS', exact: true })).toBeVisible();
  await expectRenderedPlatformIcons(page);
  await expect(page.getByRole('link', { name: 'Downloads' })).toBeVisible();
  await context.close();
});
