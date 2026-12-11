import {defineConfig, devices} from '@playwright/test';
import common from './playwright.config';

// Keep the existing Chrome suite usable without a WebKit installation.
export default defineConfig({
  ...common,
  testMatch: 'sos.spec.ts',
  outputDir: 'test-results/sos',
  projects: [
    {name: 'chrome', use: {...devices['Desktop Chrome'], channel: 'chrome'}},
    {name: 'webkit', use: devices['Desktop Safari']},
    {name: 'iphone-webkit', use: devices['iPhone 13']},
    {name: 'android-chrome', use: {...devices['Pixel 5'], channel: 'chrome'}}
  ]
});
