export const OCEAN_PIXEL_SIZE = 4;
export const OCEAN_STEPS_PER_SECOND = 8;
export const NOISE_TILE_SIZE = 128;
export const NOISE_CHANNELS = 4;
export const NOISE_SEED = 1225;

const SWELL_COLUMNS = 9;
const SWELL_ROWS = 24;
const CHOP_COLUMNS = 20;
const CHOP_ROWS = 40;
const CHOP_WEIGHT = 0.2;
const CREST_THICKNESS = 1;
const FOAM_TRAIL_X = 2;
const FOAM_TRAIL_Y = 2;
const FOAM_SPECKLE = 0.45;
const NEAR_DRIFT = { x: 0.25, y: -0.0625 };
const FAR_DRIFT = { x: -0.125, y: -0.03125 };

export type GridSize = {
	columns: number;
	rows: number;
};

export type Offset = {
	x: number;
	y: number;
};

export type ScrollOffsets = {
	near: Offset;
	far: Offset;
};

export function gridSize(
	cssWidth: number,
	cssHeight: number,
	pixelSize = OCEAN_PIXEL_SIZE
): GridSize {
	if (!(cssWidth > 0) || !(cssHeight > 0) || !(pixelSize > 0)) {
		return { columns: 0, rows: 0 };
	}

	return {
		columns: Math.ceil(cssWidth / pixelSize),
		rows: Math.ceil(cssHeight / pixelSize)
	};
}

export function wrap(value: number, period: number): number {
	return ((value % period) + period) % period;
}

export function scrollOffsets(step: number): ScrollOffsets {
	return {
		near: {
			x: wrap(Math.floor(step * NEAR_DRIFT.x), NOISE_TILE_SIZE),
			y: wrap(Math.floor(step * NEAR_DRIFT.y), NOISE_TILE_SIZE)
		},
		far: {
			x: wrap(step * FAR_DRIFT.x, NOISE_TILE_SIZE),
			y: wrap(step * FAR_DRIFT.y, NOISE_TILE_SIZE)
		}
	};
}

function createRandom(seed: number): () => number {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let mixed = Math.imul(state ^ (state >>> 15), state | 1);
		mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
		return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
	};
}

function smooth(t: number): number {
	return t * t * (3 - 2 * t);
}

function createPeriodicNoise(
	random: () => number,
	columns: number,
	rows: number
): (x: number, y: number) => number {
	const lattice = Float32Array.from({ length: columns * rows }, random);

	return (x, y) => {
		const latticeX = (x / NOISE_TILE_SIZE) * columns;
		const latticeY = (y / NOISE_TILE_SIZE) * rows;
		const left = Math.floor(latticeX);
		const top = Math.floor(latticeY);
		const blendX = smooth(latticeX - left);
		const blendY = smooth(latticeY - top);
		const at = (column: number, row: number) =>
			lattice[wrap(row, rows) * columns + wrap(column, columns)];
		const upper = at(left, top) * (1 - blendX) + at(left + 1, top) * blendX;
		const lower = at(left, top + 1) * (1 - blendX) + at(left + 1, top + 1) * blendX;
		return upper * (1 - blendY) + lower * blendY;
	};
}

export function createNoiseTile(seed = NOISE_SEED): Uint8Array {
	const random = createRandom(seed);
	const swell = createPeriodicNoise(random, SWELL_COLUMNS, SWELL_ROWS);
	const chop = createPeriodicNoise(random, CHOP_COLUMNS, CHOP_ROWS);
	const height = (x: number, y: number) =>
		swell(x, y) * (1 - CHOP_WEIGHT) + chop(x, y) * CHOP_WEIGHT;

	const tile = new Uint8Array(NOISE_TILE_SIZE * NOISE_TILE_SIZE * NOISE_CHANNELS);
	for (let y = 0; y < NOISE_TILE_SIZE; y++) {
		for (let x = 0; x < NOISE_TILE_SIZE; x++) {
			const index = (y * NOISE_TILE_SIZE + x) * NOISE_CHANNELS;
			const foam = height(x - FOAM_TRAIL_X, y - FOAM_TRAIL_Y) - random() * FOAM_SPECKLE;
			tile[index] = Math.round(height(x, y) * 255);
			tile[index + 1] = Math.round(height(x, y - CREST_THICKNESS) * 255);
			tile[index + 2] = Math.round(Math.max(foam, 0) * 255);
			tile[index + 3] = 255;
		}
	}

	return tile;
}
