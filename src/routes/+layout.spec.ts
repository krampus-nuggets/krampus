import { describe, expect, it } from 'vitest';
import { prerender, trailingSlash } from './+layout';

describe('+layout.ts', () => {
	it('prerenders every route with trailing slashes', () => {
		expect(prerender).toBe(true);
		expect(trailingSlash).toBe('always');
	});
});
