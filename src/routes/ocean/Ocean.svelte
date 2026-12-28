<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { shouldAnimate } from '#lib/motion.js';
	import { gridSize, OCEAN_PIXEL_SIZE, OCEAN_STEPS_PER_SECOND } from './grid';
	import { createOcean } from './renderer';

	const attachOcean: Attachment<HTMLDivElement> = (host) => {
		const canvas = host.querySelector('canvas');
		const ocean = canvas && createOcean(canvas);
		if (!ocean) {
			return;
		}

		const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
		let step = 0;
		let timer: ReturnType<typeof setInterval> | undefined;

		const advance = () => {
			step += 1;
			ocean.draw(step);
		};

		const syncTimer = () => {
			clearInterval(timer);
			timer = shouldAnimate(motionQuery.matches, document.hidden)
				? setInterval(advance, 1000 / OCEAN_STEPS_PER_SECOND)
				: undefined;
		};

		const resize = () => {
			const { columns, rows } = gridSize(host.clientWidth, host.clientHeight);
			if (columns === 0 || (columns === canvas.width && rows === canvas.height)) {
				return;
			}

			canvas.style.width = `${columns * OCEAN_PIXEL_SIZE}px`;
			canvas.style.height = `${rows * OCEAN_PIXEL_SIZE}px`;
			ocean.resize(columns, rows);
			ocean.draw(step);
		};

		const observer = new ResizeObserver(resize);
		observer.observe(host);
		motionQuery.addEventListener('change', syncTimer);
		document.addEventListener('visibilitychange', syncTimer);
		resize();
		syncTimer();

		return () => {
			clearInterval(timer);
			observer.disconnect();
			motionQuery.removeEventListener('change', syncTimer);
			document.removeEventListener('visibilitychange', syncTimer);
			ocean.dispose();
		};
	};
</script>

<div class="ocean" data-ocean {@attach attachOcean}>
	<canvas width="0" height="0" aria-hidden="true"></canvas>
</div>

<style>
	.ocean {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
	}

	canvas {
		display: block;
		max-width: none;
		image-rendering: pixelated;
	}
</style>
