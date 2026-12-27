import { describe, expect, it } from 'vitest';
import {
	APPLE_TOUCH_ICON_PATH,
	FAVICON_ICO_PATH,
	FAVICON_PNG_PATH,
	FAVICON_SVG_PATH,
	OG_IMAGE_PATH,
	SITE_DESCRIPTION,
	SITE_NAME,
	SITE_TITLE,
	THEME_COLOR,
	WEB_MANIFEST_PATH,
	absoluteUrl,
	canonicalUrl,
	websiteJsonLd
} from './meta';

const pageUrl = new URL('https://example.test/path?q=1#hash');

describe('site identity', () => {
	it('exports the public name, title, description, and theme color', () => {
		expect(SITE_NAME).toBe('Krampus');
		expect(SITE_TITLE).toBe('krampus.');
		expect(SITE_DESCRIPTION).toBe('You. In the bag.');
		expect(THEME_COLOR).toBe('#000000');
	});

	it('exports well-known static asset paths', () => {
		expect(FAVICON_PNG_PATH).toBe('/favicon-96x96.png');
		expect(FAVICON_SVG_PATH).toBe('/favicon.svg');
		expect(FAVICON_ICO_PATH).toBe('/favicon.ico');
		expect(APPLE_TOUCH_ICON_PATH).toBe('/apple-touch-icon.png');
		expect(WEB_MANIFEST_PATH).toBe('/site.webmanifest');
		expect(OG_IMAGE_PATH).toBe('/web-app-manifest-512x512.png');
	});
});

describe('canonicalUrl', () => {
	it('keeps origin and pathname and drops search and hash', () => {
		expect(canonicalUrl(pageUrl)).toBe('https://example.test/path');
	});

	it('preserves a trailing slash on the pathname', () => {
		expect(canonicalUrl(new URL('https://example.test/'))).toBe('https://example.test/');
	});

	it('falls back to a pathname when the origin is not http(s)', () => {
		expect(canonicalUrl(new URL('a:'))).toBe('/');
	});
});

describe('absoluteUrl', () => {
	it('resolves a site-root path against the request origin', () => {
		expect(absoluteUrl(pageUrl, OG_IMAGE_PATH)).toBe(
			'https://example.test/web-app-manifest-512x512.png'
		);
	});

	it('resolves a relative path against origin and pathname', () => {
		expect(
			absoluteUrl(new URL('https://example.test/krampus/'), './web-app-manifest-512x512.png')
		).toBe('https://example.test/krampus/web-app-manifest-512x512.png');
	});

	it('returns the pathname when the origin is not http(s)', () => {
		expect(absoluteUrl(new URL('a:'), OG_IMAGE_PATH)).toBe(OG_IMAGE_PATH);
	});
});

describe('websiteJsonLd', () => {
	it('returns WebSite structured data for the canonical URL', () => {
		expect(websiteJsonLd(pageUrl)).toEqual({
			'@context': 'https://schema.org',
			'@type': 'WebSite',
			name: SITE_NAME,
			url: 'https://example.test/path',
			description: SITE_DESCRIPTION
		});
	});
});
