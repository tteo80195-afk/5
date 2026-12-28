import { expect, test, type Page } from '@playwright/test';
import { ATLEIDO, suBusena } from './pagalba.ts';

test.use({ serviceWorkers: 'block' });
test.beforeEach(({ page }) => page.clock.setFixedTime(new Date('2026-12-28T10:00:00+02:00')));

test('pradžia: šešios grupės, 19 skirtingų ikonų, telefone telpa į 1900 px', async ({ page }, { project }) => {
  await page.goto('/');
  const lenta = page.getByRole('navigation', { name: 'Situacijos' });
  await expect(lenta.getByRole('heading', { level: 2 })).toHaveText(['Skubu', 'Darbas', 'Pinigai ir pirkiniai', 'Namai', 'Šeima', 'Dokumentai ir baudos']);
  const eilutes = await lenta.getByRole('link').evaluateAll((a) => a.map((x) => ({ aukstis: x.getBoundingClientRect().height, ikona: x.querySelector('path')!.getAttribute('d') })));
  expect(eilutes).toHaveLength(19);
  expect(new Set(eilutes.map((e) => e.ikona)).size).toBe(19);
  expect(Math.min(...eilutes.map((e) => e.aukstis))).toBeGreaterThanOrEqual(44);
  if (project.name === 'telefonas') expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(1900);
});

/** Žodžiai, kurie nutrūksta eilutės gale. Ilgesni kaip 12 raidžių 320 px ekrane didžiausiu tekstu netelpa niekaip. */
const luzta = (page: Page) => page.evaluate(() => {
  const rasta: string[] = [], tekstai = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t = tekstai.nextNode() as Text | null; t; t = tekstai.nextNode() as Text | null) for (const m of t.data.matchAll(/\p{L}+/gu)) {
    if (m[0].length > 12) continue;
    const r = document.createRange();
    r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length);
    if (new Set([...r.getClientRects()].filter((x) => x.width > 1).map((x) => Math.round(x.top))).size > 1) rasta.push(m[0]);
  }
  return rasta;
});
for (const plotis of [390, 360, 320]) test(`didžiausias tekstas ${plotis} px ekrane: žodžiai nelūžta ir niekas neišlenda`, async ({ page }, { project }) => {
  test.skip(project.name !== 'telefonas');
  await page.setViewportSize({ width: plotis, height: 844 });
  await suBusena(page, { bylos: [ATLEIDO], nustatymai: { tekstas: 'labai_didelis' } });
  for (const [adresas, laukti] of [['/', '.lenta'], ['/#/s/atleido', '.atsakymai'], ['/#/s/gime', '.atsakymai'], ['/#/bylos', '.bylu-sarasas'], ['/#/byla/t0', '.planas h1']] as const) {
    await page.goto(adresas);
    await page.locator(laukti).first().waitFor();
    expect(await luzta(page), adresas).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), adresas).toBeLessThanOrEqual(plotis);
  }
});
