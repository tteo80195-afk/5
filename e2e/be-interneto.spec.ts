import { expect, test } from '@playwright/test';
import { ATLEIDO, suBusena } from './pagalba.ts';

test('dingus internetui veikia viskas, net ir PDF', async ({ page, context }) => {
  await suBusena(page, { bylos: [ATLEIDO] });
  await page.goto('/');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Ką daryti');
  await page.goto('/#/byla/t0/dok/dgk-prasymas');
  for (const m of ['Atsisiųsti PDF', 'Atsisiųsti Word (.docx)']) {
    const [f] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: m }).click()]);
    expect(f.suggestedFilename()).toMatch(/\.(pdf|docx)$/);
  }
  await page.goto('/#/s/sukciai');
  await expect(page.locator('.atsakymai button').first()).toBeVisible();
});

test('niekas nesiunčiama į kitus serverius', async ({ page }) => {
  const svetimi: string[] = [];
  page.on('request', (r) => { if (!r.url().startsWith('http://localhost:4173') && !/^(blob|data):/.test(r.url())) svetimi.push(r.url()); });
  await suBusena(page, { bylos: [ATLEIDO] });
  for (const e of ['', '#/byla/t0', '#/byla/t0/dok/dgk-prasymas', '#/pagalba', '#/saltiniai']) await page.goto('/' + e);
  expect(svetimi).toEqual([]);
});
