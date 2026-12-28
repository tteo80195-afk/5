import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: '75%',
  reporter: 'list',
  use: { baseURL: 'http://localhost:4173', locale: 'lt-LT', timezoneId: 'Europe/Vilnius' },
  projects: [
    { name: 'telefonas', use: { viewport: { width: 390, height: 844 } } },
    { name: 'kompiuteris', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: { command: 'npx vite build && npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: true },
});
