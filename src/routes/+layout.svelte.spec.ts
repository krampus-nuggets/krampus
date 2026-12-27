import { createRawSnippet } from 'svelte';
import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	COLOR_SCHEME,
	OG_IMAGE_ALT,
	OG_LOCALE,
	OG_TYPE,
	SITE_DESCRIPTION,
	SITE_NAME,
	SITE_TITLE,
	THEME_COLOR,
	TWITTER_CARD
} from '#lib/meta.js';
import Layout from './+layout.svelte';

function attr(selector: string, name: string): string | null {
	return document.querySelector(selector)?.getAttribute(name) ?? null;
}

describe('+layout.svelte', () => {
	it('renders children, site metadata, icons, and a full-viewport shell without a demo overlay', async () => {
		const children = createRawSnippet(() => ({
			render: () => `<p>layout-child</p>`
		}));

		render(Layout, { children, data: {}, params: {} });

		await expect.element(page.getByText('layout-child')).toBeInTheDocument();

		expect(attr('meta[name="description"]', 'content')).toBe(SITE_DESCRIPTION);
		expect(attr('meta[name="theme-color"]', 'content')).toBe(THEME_COLOR);
		expect(attr('meta[name="color-scheme"]', 'content')).toBe(COLOR_SCHEME);
		expect(attr('meta[name="apple-mobile-web-app-title"]', 'content')).toBe(SITE_NAME);

		expect(attr('link[rel="icon"][type="image/png"]', 'href')).toContain('favicon-96x96.png');
		expect(attr('link[rel="icon"][type="image/png"]', 'sizes')).toBe('96x96');
		expect(attr('link[rel="icon"][type="image/svg+xml"]', 'href')).toContain('favicon.svg');
		expect(attr('link[rel="shortcut icon"]', 'href')).toContain('favicon.ico');
		expect(attr('link[rel="apple-touch-icon"]', 'href')).toContain('apple-touch-icon.png');
		expect(attr('link[rel="apple-touch-icon"]', 'sizes')).toBe('180x180');
		expect(attr('link[rel="manifest"]', 'href')).toContain('site.webmanifest');

		const canonical = attr('link[rel="canonical"]', 'href');
		expect(canonical).toBe('/');

		expect(attr('meta[property="og:type"]', 'content')).toBe(OG_TYPE);
		expect(attr('meta[property="og:locale"]', 'content')).toBe(OG_LOCALE);
		expect(attr('meta[property="og:site_name"]', 'content')).toBe(SITE_NAME);
		expect(attr('meta[property="og:title"]', 'content')).toBe(SITE_TITLE);
		expect(attr('meta[property="og:description"]', 'content')).toBe(SITE_DESCRIPTION);
		expect(attr('meta[property="og:url"]', 'content')).toBe(canonical);
		expect(attr('meta[property="og:image"]', 'content')).toContain('web-app-manifest-512x512.png');
		expect(attr('meta[property="og:image:alt"]', 'content')).toBe(OG_IMAGE_ALT);

		expect(attr('meta[name="twitter:card"]', 'content')).toBe(TWITTER_CARD);
		expect(attr('meta[name="twitter:title"]', 'content')).toBe(SITE_TITLE);
		expect(attr('meta[name="twitter:description"]', 'content')).toBe(SITE_DESCRIPTION);
		expect(attr('meta[name="twitter:image"]', 'content')).toContain('web-app-manifest-512x512.png');

		const jsonLd = document.querySelector('script[type="application/ld+json"]');
		expect(jsonLd).not.toBeNull();
		expect(JSON.parse(jsonLd?.textContent ?? '')).toEqual({
			'@context': 'https://schema.org',
			'@type': 'WebSite',
			name: SITE_NAME,
			url: canonical,
			description: SITE_DESCRIPTION
		});

		const shell = document.querySelector('[data-shell]');
		expect(shell).not.toBeNull();
		expect(document.body.textContent).not.toContain('sv addon demos');
	});
});
