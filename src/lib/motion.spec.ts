import { describe, expect, it } from 'vitest';
import { shouldAnimate } from './motion';

describe('shouldAnimate', () => {
	it('animates only when the tab is visible and motion is allowed', () => {
		expect(shouldAnimate(false, false)).toBe(true);
		expect(shouldAnimate(true, false)).toBe(false);
		expect(shouldAnimate(false, true)).toBe(false);
		expect(shouldAnimate(true, true)).toBe(false);
	});
});
