import { expect, test, type Page } from '@playwright/test';

const viewports = [
	{ width: 390, height: 844 },
	{ width: 768, height: 1024 },
	{ width: 1440, height: 900 },
	{ width: 3440, height: 1440 }
] as const;

async function assertPlaceholder(page: Page) {
	await expect(page).toHaveTitle('krampus.');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('krampus.');

	const canvas = page.locator('canvas');
	await expect(canvas).toBeVisible();
	const box = await canvas.boundingBox();
	expect(box).not.toBeNull();
	expect(box?.width ?? 0).toBeGreaterThan(0);
	expect(box?.height ?? 0).toBeGreaterThan(0);

	const stage = page.locator('[data-stage]');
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

for (const viewport of viewports) {
	test(`placeholder fills ${viewport.width}x${viewport.height} without scrolling`, async ({
		page
	}) => {
		await page.setViewportSize(viewport);
		await page.goto('/');
		await assertPlaceholder(page);
	});
}
