import { expect, test, type Page } from '@playwright/test';
import {
	COLOR_SCHEME,
	OG_IMAGE_ALT,
	OG_IMAGE_PATH,
	OG_LOCALE,
	OG_TYPE,
	SITE_DESCRIPTION,
	SITE_NAME,
	SITE_TITLE,
	THEME_COLOR,
	TWITTER_CARD,
	absoluteUrl,
	canonicalUrl,
	websiteJsonLd
} from '../lib/meta';
import { gridSize } from './ocean/grid';

const viewports = [
	{ width: 390, height: 844 },
	{ width: 768, height: 1024 },
	{ width: 1440, height: 900 },
	{ width: 3440, height: 1440 }
] as const;

async function assertPlaceholder(page: Page) {
	await expect(page).toHaveTitle(SITE_TITLE);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(SITE_TITLE);

	const stage = page.locator('[data-stage]');
	const stageSize = await stage.evaluate((element) => ({
		width: element.clientWidth,
		height: element.clientHeight
	}));

	for (const canvas of [
		page.locator('[data-ocean] canvas'),
		page.locator('[data-wordmark] canvas')
	]) {
		await expect(canvas).toBeVisible();
		const box = await canvas.boundingBox();
		expect(box?.width ?? 0).toBeGreaterThanOrEqual(stageSize.width);
		expect(box?.height ?? 0).toBeGreaterThanOrEqual(stageSize.height);
	}

	const grid = gridSize(stageSize.width, stageSize.height);
	await expect(page.locator('[data-ocean] canvas')).toHaveJSProperty('width', grid.columns);
	await expect(page.locator('[data-ocean] canvas')).toHaveJSProperty('height', grid.rows);
	await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('opacity', '0');

	await expect(stage).toHaveCSS('border-top-width', '3px');
	await expect(stage).toHaveCSS('border-right-width', '3px');
	await expect(stage).toHaveCSS('border-bottom-width', '3px');
	await expect(stage).toHaveCSS('border-left-width', '3px');
	await expect(stage).toHaveCSS('border-top-color', 'rgb(255, 255, 255)');
	await expect(stage).toHaveCSS('background-color', 'rgb(0, 0, 0)');

	const frame = page.locator('[data-frame]');
	await expect(frame).toHaveCSS('background-color', 'rgb(0, 0, 0)');

	const overflow = await page.evaluate(() => {
		const root = document.documentElement;
		return {
			scrollWidth: Math.max(root.scrollWidth, document.body.scrollWidth),
			scrollHeight: Math.max(root.scrollHeight, document.body.scrollHeight),
			clientWidth: root.clientWidth,
			clientHeight: root.clientHeight
		};
	});
	expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);
	expect(overflow.scrollHeight).toBeLessThanOrEqual(overflow.clientHeight + 1);
}

async function assertSiteMetadata(page: Page) {
	const originUrl = new URL(page.url());
	const canonical = canonicalUrl(originUrl);
	const imageUrl = absoluteUrl(originUrl, OG_IMAGE_PATH);

	await expect(page).toHaveTitle(SITE_TITLE);
	await expect(page.locator('meta[name="description"]')).toHaveAttribute(
		'content',
		SITE_DESCRIPTION
	);
	await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', THEME_COLOR);
	await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', COLOR_SCHEME);
	await expect(page.locator('meta[name="apple-mobile-web-app-title"]')).toHaveAttribute(
		'content',
		SITE_NAME
	);

	await expect(page.locator('link[rel="icon"][type="image/png"]')).toHaveAttribute(
		'href',
		/favicon-96x96\.png/
	);
	await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute(
		'href',
		/favicon\.svg/
	);
	await expect(page.locator('link[rel="shortcut icon"]')).toHaveAttribute('href', /favicon\.ico/);
	await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
		'href',
		/apple-touch-icon\.png/
	);
	await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', /site\.webmanifest/);
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical);

	await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', OG_TYPE);
	await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', OG_LOCALE);
	await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', SITE_NAME);
	await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', SITE_TITLE);
	await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
		'content',
		SITE_DESCRIPTION
	);
	await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonical);
	await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', imageUrl);
	await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
		'content',
		OG_IMAGE_ALT
	);

	await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', TWITTER_CARD);
	await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', SITE_TITLE);
	await expect(page.locator('meta[name="twitter:description"]')).toHaveAttribute(
		'content',
		SITE_DESCRIPTION
	);
	await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', imageUrl);

	const jsonLd = page.locator('script[type="application/ld+json"]');
	await expect(jsonLd).toHaveCount(1);
	const parsed = JSON.parse((await jsonLd.textContent()) ?? '');
	expect(parsed).toEqual(websiteJsonLd(originUrl));
}

async function captureStageCorner(page: Page): Promise<Buffer> {
	const box = await page.locator('[data-stage]').boundingBox();
	return page.screenshot({
		clip: { x: (box?.x ?? 0) + 3, y: (box?.y ?? 0) + 3, width: 320, height: 200 }
	});
}

for (const viewport of viewports) {
	test(`placeholder fills ${viewport.width}x${viewport.height} without scrolling`, async ({
		page
	}) => {
		await page.setViewportSize(viewport);
		await page.goto('/');
		await assertPlaceholder(page);
	});
}

test('ocean moves behind the wordmark', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');
	await assertPlaceholder(page);

	const first = await captureStageCorner(page);
	await expect.poll(async () => (await captureStageCorner(page)).equals(first)).toBe(false);
});

test('ocean holds a still frame with reduced motion', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');
	await assertPlaceholder(page);

	const first = await captureStageCorner(page);
	await page.waitForTimeout(1000);
	expect((await captureStageCorner(page)).equals(first)).toBe(true);

	await page.locator('[data-ocean]').evaluate((element) => {
		element.style.visibility = 'hidden';
	});
	expect((await captureStageCorner(page)).equals(first)).toBe(false);
});

test('serves favicon assets and site metadata on /', async ({ page, request }) => {
	for (const path of [
		'/favicon.ico',
		'/favicon.svg',
		'/favicon-96x96.png',
		'/apple-touch-icon.png',
		'/web-app-manifest-192x192.png',
		'/web-app-manifest-512x512.png',
		'/site.webmanifest'
	]) {
		const response = await request.get(path);
		expect(response.ok(), path).toBe(true);
	}

	const manifest = await request.get('/site.webmanifest');
	const body = await manifest.json();
	expect(body.name).toBe(SITE_NAME);
	expect(body.description).toBe(SITE_DESCRIPTION);
	expect(body.start_url).toBe('./');
	expect(body.icons).toEqual(
		expect.arrayContaining([
			expect.objectContaining({ src: 'web-app-manifest-192x192.png', purpose: 'any' }),
			expect.objectContaining({ src: 'web-app-manifest-192x192.png', purpose: 'maskable' }),
			expect.objectContaining({ src: 'web-app-manifest-512x512.png', purpose: 'any' }),
			expect.objectContaining({ src: 'web-app-manifest-512x512.png', purpose: 'maskable' })
		])
	);

	await page.goto('/');
	await assertSiteMetadata(page);
});
