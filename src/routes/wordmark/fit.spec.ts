import { describe, expect, it } from 'vitest';
import {
	cameraDistance,
	capPixelRatio,
	centerOffset,
	PIXEL_BUDGET,
	shouldAnimate,
	shouldAntialias
} from './fit';

describe('capPixelRatio', () => {
	it('caps device pixel ratio at 2', () => {
		expect(capPixelRatio(3, 390, 844)).toBe(2);
	});

	it('keeps a 1x ratio on a typical desktop', () => {
		expect(capPixelRatio(1, 1440, 900)).toBe(1);
	});

	it('drops below the max ratio on an ultrawide high-dpr canvas', () => {
		const ratio = capPixelRatio(2, 3440, 1440);
		expect(ratio).toBeLessThan(2);
		expect(3440 * 1440 * ratio * ratio).toBeLessThanOrEqual(PIXEL_BUDGET + 1);
	});

	it('returns 1 when the canvas has no size', () => {
		expect(capPixelRatio(2, 0, 800)).toBe(1);
		expect(capPixelRatio(2, 800, 0)).toBe(1);
	});
});

describe('cameraDistance', () => {
	it('pulls the camera back for a wider viewport', () => {
		const portrait = cameraDistance(8, 1, 0.2, 9 / 16);
		const landscape = cameraDistance(8, 1, 0.2, 16 / 9);
		const ultrawide = cameraDistance(8, 1, 0.2, 3440 / 1440);
		expect(portrait).toBeGreaterThan(landscape);
		expect(ultrawide).toBeGreaterThan(0);
		expect(landscape).toBeGreaterThan(ultrawide * 0.25);
	});

	it('adds depth so extrusion stays in view', () => {
		const withoutDepth = cameraDistance(8, 1, 0, 16 / 9);
		const withDepth = cameraDistance(8, 1, 2, 16 / 9);
		expect(withDepth).toBeGreaterThan(withoutDepth);
	});
});

describe('shouldAnimate', () => {
	it('animates only when the tab is visible and motion is allowed', () => {
		expect(shouldAnimate(false, false)).toBe(true);
		expect(shouldAnimate(true, false)).toBe(false);
		expect(shouldAnimate(false, true)).toBe(false);
		expect(shouldAnimate(true, true)).toBe(false);
	});
});

describe('centerOffset', () => {
	it('moves the origin to the midpoint of a glyph box that starts at zero', () => {
		expect(centerOffset(0, 8)).toBe(-4);
	});

	it('is zero when the box is already centered', () => {
		expect(centerOffset(-3, 3)).toBe(0);
	});
});

describe('shouldAntialias', () => {
	it('enables antialias only at 1x or below', () => {
		expect(shouldAntialias(1)).toBe(true);
		expect(shouldAntialias(0.75)).toBe(true);
		expect(shouldAntialias(1.5)).toBe(false);
		expect(shouldAntialias(2)).toBe(false);
	});
});
