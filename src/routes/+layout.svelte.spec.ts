import { createRawSnippet } from 'svelte';
import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Layout from './+layout.svelte';

describe('+layout.svelte', () => {
	it('renders children, favicon, and a full-viewport shell without a demo overlay', async () => {
		const children = createRawSnippet(() => ({
			render: () => `<p>layout-child</p>`
		}));

		render(Layout, { children, data: {}, params: {} });

		await expect.element(page.getByText('layout-child')).toBeInTheDocument();

		const icon = document.querySelector('link[rel="icon"]');
		expect(icon).not.toBeNull();
		expect(icon?.getAttribute('href')).toBeTruthy();

		const shell = document.querySelector('[data-shell]');
		expect(shell).not.toBeNull();
		expect(document.body.textContent).not.toContain('sv addon demos');
	});
});
