<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { WORDMARK_TEXT } from './fit';

	const attachWordmark: Attachment<HTMLCanvasElement> = (canvas) => {
		let disposed = false;
		let dispose = () => {};

		void import('./scene').then(({ createWordmark }) => {
			if (disposed) {
				return;
			}

			dispose = createWordmark(canvas).dispose;
		});

		return () => {
			disposed = true;
			dispose();
		};
	};
</script>

<div class="wordmark">
	<h1>{WORDMARK_TEXT}</h1>
	<canvas aria-hidden="true" {@attach attachWordmark}></canvas>
</div>

<style>
	.wordmark {
		position: relative;
		width: 100%;
		height: 100%;
	}

	h1 {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		margin: 0;
		color: #fff;
		font-size: clamp(2rem, 10vw, 6rem);
		font-weight: 400;
		letter-spacing: 0.02em;
		pointer-events: none;
	}

	canvas {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
	}
</style>
