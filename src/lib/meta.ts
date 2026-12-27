export const SITE_NAME = 'Krampus';
export const SITE_TITLE = 'krampus.';
export const SITE_DESCRIPTION = 'You. In the bag.';
export const THEME_COLOR = '#000000';
export const COLOR_SCHEME = 'dark';
export const OG_LOCALE = 'en_US';
export const OG_TYPE = 'website';
export const TWITTER_CARD = 'summary';
export const OG_IMAGE_PATH = '/web-app-manifest-512x512.png';
export const OG_IMAGE_ALT = 'Krampus icon';
export const FAVICON_PNG_PATH = '/favicon-96x96.png';
export const FAVICON_SVG_PATH = '/favicon.svg';
export const FAVICON_ICO_PATH = '/favicon.ico';
export const APPLE_TOUCH_ICON_PATH = '/apple-touch-icon.png';
export const WEB_MANIFEST_PATH = '/site.webmanifest';

export type SiteUrl = Pick<URL, 'origin' | 'pathname' | 'protocol'>;

function httpOrigin(url: SiteUrl): string | null {
	if (url.protocol === 'http:' || url.protocol === 'https:') {
		return url.origin;
	}

	return null;
}

export function canonicalUrl(url: SiteUrl): string {
	const origin = httpOrigin(url);
	if (origin) {
		return new URL(url.pathname, origin).href;
	}

	return url.pathname || '/';
}

export function absoluteUrl(url: SiteUrl, pathname: string): string {
	const origin = httpOrigin(url);
	if (origin) {
		return new URL(pathname, `${origin}${url.pathname}`).href;
	}

	return pathname;
}

export function websiteJsonLd(url: SiteUrl): {
	'@context': 'https://schema.org';
	'@type': 'WebSite';
	name: string;
	url: string;
	description: string;
} {
	return {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		name: SITE_NAME,
		url: canonicalUrl(url),
		description: SITE_DESCRIPTION
	};
}
