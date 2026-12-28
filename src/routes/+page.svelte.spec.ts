import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { SITE_TITLE } from '#lib/meta.js';
import Page from './+page.svelte';

describe('+page.svelte', () => {
	it('renders the inset white-bordered black stage around the wordmark', async () => {
		render(Page);

		await expect.element(page.getByRole('heading', { level: 1 })).toHaveTextContent(SITE_TITLE);
		expect(document.title).toBe(SITE_TITLE);

		const frame = document.querySelector('[data-frame]');
		const stage = document.querySelector('[data-stage]');
		expect(frame).not.toBeNull();
		expect(stage).not.toBeNull();

		const frameStyle = getComputedStyle(frame as HTMLElement);
		expect(frameStyle.backgroundColor).toBe('rgb(0, 0, 0)');

		const stageStyle = getComputedStyle(stage as HTMLElement);
		expect(stageStyle.borderTopWidth).toBe('3px');
		expect(stageStyle.borderRightWidth).toBe('3px');
		expect(stageStyle.borderBottomWidth).toBe('3px');
		expect(stageStyle.borderLeftWidth).toBe('3px');
		expect(stageStyle.borderTopStyle).toBe('solid');
		expect(stageStyle.borderTopColor).toBe('rgb(255, 255, 255)');
		expect(stageStyle.backgroundColor).toBe('rgb(0, 0, 0)');
	});

	it('layers the ocean behind the wordmark inside the stage', () => {
		render(Page);

		const layers = [...(document.querySelector('[data-stage]')?.children ?? [])];
		expect(layers).toHaveLength(2);
		expect(layers[0].hasAttribute('data-ocean')).toBe(true);
		expect(layers[1].hasAttribute('data-wordmark')).toBe(true);
	});
});
