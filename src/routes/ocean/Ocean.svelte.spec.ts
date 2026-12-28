import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { gridSize, OCEAN_PIXEL_SIZE } from './grid';
import Ocean from './Ocean.svelte';
import { createOcean, type OceanHandle } from './renderer';

const COLUMNS = 240;
const ROWS = 160;

let ocean: OceanHandle | null = null;

afterEach(() => {
	ocean?.dispose();
	ocean = null;
	document.body.removeAttribute('style');
});

function drawFrame(canvas: HTMLCanvasElement, handle: OceanHandle, step: number): Uint8Array {
	handle.draw(step);
	const gl = canvas.getContext('webgl2') as WebGL2RenderingContext;
	const pixels = new Uint8Array(COLUMNS * ROWS * 4);
	gl.readPixels(0, 0, COLUMNS, ROWS, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
	return pixels;
}

function share(pixels: Uint8Array, matches: (level: number) => boolean): number {
	let count = 0;
	for (let i = 0; i < pixels.length; i += 4) {
		if (matches(pixels[i])) {
			count += 1;
		}
	}
	return count / (pixels.length / 4);
}

describe('Ocean.svelte', () => {
	it('covers its container with a decorative low-resolution canvas', async () => {
		document.body.style.cssText = 'position: relative; width: 410px; height: 302px; margin: 0';
		render(Ocean);

		const host = document.querySelector<HTMLElement>('[data-ocean]');
		const canvas = host?.querySelector('canvas');
		expect(host).not.toBeNull();
		expect(canvas?.getAttribute('aria-hidden')).toBe('true');

		const { columns, rows } = gridSize(host?.clientWidth ?? 0, host?.clientHeight ?? 0);
		expect(columns).toBeGreaterThan(0);
		await expect.poll(() => canvas?.width).toBe(columns);
		expect(canvas?.height).toBe(rows);
		expect(canvas?.clientWidth).toBe(columns * OCEAN_PIXEL_SIZE);
		expect(canvas?.clientHeight).toBe(rows * OCEAN_PIXEL_SIZE);
		expect(getComputedStyle(canvas as HTMLCanvasElement).imageRendering).toBe('pixelated');
	});
});

describe('createOcean', () => {
	it('draws sparse white crests and gray foam on black, and moves between steps', () => {
		const canvas = document.createElement('canvas');
		ocean = createOcean(canvas);
		expect(ocean).not.toBeNull();
		const handle = ocean as OceanHandle;
		handle.resize(COLUMNS, ROWS);

		const first = drawFrame(canvas, handle, 0);
		expect(share(first, (level) => level === 0)).toBeGreaterThan(0.8);
		expect(share(first, (level) => level === 255)).toBeGreaterThan(0.002);
		expect(share(first, (level) => level === 255)).toBeLessThan(0.1);
		expect(share(first, (level) => level > 0 && level < 255)).toBeGreaterThan(0.002);

		expect(drawFrame(canvas, handle, 0)).toEqual(first);
		expect(drawFrame(canvas, handle, 16)).not.toEqual(first);
	});
});
