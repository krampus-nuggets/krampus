import { describe, expect, it } from 'vitest';
import {
	createNoiseTile,
	gridSize,
	NOISE_CHANNELS,
	NOISE_TILE_SIZE,
	OCEAN_PIXEL_SIZE,
	scrollOffsets,
	wrap
} from './grid';

describe('gridSize', () => {
	it('uses one cell per ocean pixel', () => {
		expect(gridSize(1440, 900)).toEqual({ columns: 360, rows: 225 });
	});

	it('rounds up so the grid always covers the stage', () => {
		const { columns, rows } = gridSize(1410, 871);
		expect(columns * OCEAN_PIXEL_SIZE).toBeGreaterThanOrEqual(1410);
		expect(rows * OCEAN_PIXEL_SIZE).toBeGreaterThanOrEqual(871);
		expect(columns).toBe(353);
		expect(rows).toBe(218);
	});

	it('is empty when the stage has no usable size', () => {
		expect(gridSize(0, 900)).toEqual({ columns: 0, rows: 0 });
		expect(gridSize(1440, -1)).toEqual({ columns: 0, rows: 0 });
		expect(gridSize(Number.NaN, 900)).toEqual({ columns: 0, rows: 0 });
	});
});

describe('wrap', () => {
	it('keeps values inside the period in both directions', () => {
		expect(wrap(5, 128)).toBe(5);
		expect(wrap(128, 128)).toBe(0);
		expect(wrap(-1, 128)).toBe(127);
	});
});

describe('scrollOffsets', () => {
	it('starts at the origin and moves the layers in different directions', () => {
		expect(scrollOffsets(0)).toEqual({ near: { x: 0, y: 0 }, far: { x: 0, y: 0 } });

		const { near, far } = scrollOffsets(8);
		expect(near.x).toBeLessThan(NOISE_TILE_SIZE / 2);
		expect(far.x).toBeGreaterThan(NOISE_TILE_SIZE / 2);
	});

	it('moves the near layer by whole cells', () => {
		for (let step = 0; step < 64; step++) {
			const { near } = scrollOffsets(step);
			expect(Number.isInteger(near.x)).toBe(true);
			expect(Number.isInteger(near.y)).toBe(true);
		}
	});

	it('stays inside the tile after a long session', () => {
		const { near, far } = scrollOffsets(8 * 60 * 60 * 24 + 3);
		for (const value of [near.x, near.y, far.x, far.y]) {
			expect(value).toBeGreaterThanOrEqual(0);
			expect(value).toBeLessThan(NOISE_TILE_SIZE);
		}
	});
});

describe('createNoiseTile', () => {
	it('is repeatable for a seed and different across seeds', () => {
		expect(createNoiseTile(7)).toEqual(createNoiseTile(7));
		expect(createNoiseTile(7)).not.toEqual(createNoiseTile(8));
	});

	it('fills every channel of the tile', () => {
		expect(createNoiseTile()).toHaveLength(NOISE_TILE_SIZE * NOISE_TILE_SIZE * NOISE_CHANNELS);
	});

	it('has no larger jump across its edges than inside', () => {
		const tile = createNoiseTile();
		const height = (x: number, y: number) =>
			tile[(wrap(y, NOISE_TILE_SIZE) * NOISE_TILE_SIZE + wrap(x, NOISE_TILE_SIZE)) * NOISE_CHANNELS];

		let insideX = 0;
		let insideY = 0;
		let edgeX = 0;
		let edgeY = 0;
		for (let a = 0; a < NOISE_TILE_SIZE; a++) {
			for (let b = 0; b < NOISE_TILE_SIZE - 1; b++) {
				insideX = Math.max(insideX, Math.abs(height(b + 1, a) - height(b, a)));
				insideY = Math.max(insideY, Math.abs(height(a, b + 1) - height(a, b)));
			}
			edgeX = Math.max(edgeX, Math.abs(height(NOISE_TILE_SIZE, a) - height(-1, a)));
			edgeY = Math.max(edgeY, Math.abs(height(a, NOISE_TILE_SIZE) - height(a, -1)));
		}

		expect(edgeX).toBeLessThanOrEqual(insideX);
		expect(edgeY).toBeLessThanOrEqual(insideY);
	});
});
