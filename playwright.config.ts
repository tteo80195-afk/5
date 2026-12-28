import { defineConfig } from '@playwright/test';

/** Kitas prievadas, kai vienu metu tikrinamos kelios kopijos. */
const adresas = `http://localhost:${process.env.PORTAS ?? 4173}`;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: '75%',
  reporter: 'list',
  use: { baseURL: adresas, locale: 'lt-LT', timezoneId: 'Europe/Vilnius' },
  projects: [
    { name: 'telefonas', use: { viewport: { width: 390, height: 844 } } },
    { name: 'kompiuteris', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: { command: `npx vite build && npx vite preview --port ${process.env.PORTAS ?? 4173} --strictPort`, url: adresas, reuseExistingServer: true },
});
