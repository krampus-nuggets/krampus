<script lang="ts">
	import './layout.css';
	import { asset } from '$app/paths';
	import { page } from '$app/state';
	import {
		COLOR_SCHEME,
		OG_IMAGE_ALT,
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
	} from '#lib/meta.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let canonical = $derived(canonicalUrl(page.url));
	let imageUrl = $derived(absoluteUrl(page.url, asset('web-app-manifest-512x512.png')));
	let jsonLd = $derived(JSON.stringify(websiteJsonLd(page.url)));
</script>

<svelte:head>
	<meta name="description" content={SITE_DESCRIPTION} />
	<meta name="theme-color" content={THEME_COLOR} />
	<meta name="color-scheme" content={COLOR_SCHEME} />
	<meta name="apple-mobile-web-app-title" content={SITE_NAME} />
	<link rel="icon" type="image/png" sizes="96x96" href={asset('favicon-96x96.png')} />
	<link rel="icon" type="image/svg+xml" href={asset('favicon.svg')} />
	<link rel="shortcut icon" href={asset('favicon.ico')} />
	<link rel="apple-touch-icon" sizes="180x180" href={asset('apple-touch-icon.png')} />
	<link rel="manifest" href={asset('site.webmanifest')} />
	<link rel="canonical" href={canonical} />
	<meta property="og:type" content={OG_TYPE} />
	<meta property="og:locale" content={OG_LOCALE} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:title" content={SITE_TITLE} />
	<meta property="og:description" content={SITE_DESCRIPTION} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:image:alt" content={OG_IMAGE_ALT} />
	<meta name="twitter:card" content={TWITTER_CARD} />
	<meta name="twitter:title" content={SITE_TITLE} />
	<meta name="twitter:description" content={SITE_DESCRIPTION} />
	<meta name="twitter:image" content={imageUrl} />
	<svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>

<div class="shell" data-shell>
	{@render children()}
</div>

<style>
	.shell {
		width: 100%;
		height: 100%;
		height: 100dvh;
		overflow: hidden;
		background: #000;
	}
</style>
