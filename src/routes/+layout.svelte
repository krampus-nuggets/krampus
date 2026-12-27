<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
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
