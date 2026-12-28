<script lang="ts">
	import { SITE_TITLE } from '#lib/meta.js';
	import Ocean from './ocean/Ocean.svelte';
	import Wordmark from './wordmark/Wordmark.svelte';
</script>

<svelte:head>
	<title>{SITE_TITLE}</title>
</svelte:head>

<div class="frame" data-frame>
	<div class="stage" data-stage>
		<Ocean />
		<Wordmark />
	</div>
</div>

<style>
	.frame {
		box-sizing: border-box;
		width: 100%;
		height: 100%;
		padding-top: max(0.75rem, env(safe-area-inset-top));
		padding-right: max(0.75rem, env(safe-area-inset-right));
		padding-bottom: max(0.75rem, env(safe-area-inset-bottom));
		padding-left: max(0.75rem, env(safe-area-inset-left));
		background: #000;
	}

	.stage {
		box-sizing: border-box;
		position: relative;
		width: 100%;
		height: 100%;
		overflow: hidden;
		border: 3px solid #fff;
		background: #000;
	}
</style>
