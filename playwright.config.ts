import process from 'node:process';
import { defineConfig } from '@playwright/test';

const ci = Boolean(process.env.CI);

export default defineConfig({
	forbidOnly: ci,
	retries: ci ? 2 : 0,
	webServer: {
		command: 'yarn run build && yarn run preview',
		port: 4173,
		env: {
			ORIGIN: 'http://localhost:4173'
		}
	},
	testMatch: '**/*.e2e.{ts,js}'
});
