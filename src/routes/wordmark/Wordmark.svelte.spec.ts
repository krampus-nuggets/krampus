import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Wordmark from './Wordmark.svelte';

describe('Wordmark.svelte', () => {
	it('renders the heading and a canvas', async () => {
		render(Wordmark);

		await expect.element(page.getByRole('heading', { level: 1 })).toHaveTextContent('krampus.');

		const canvas = document.querySelector('canvas');
		expect(canvas).not.toBeNull();
		expect(canvas?.getAttribute('aria-hidden')).toBe('true');
	});
});
