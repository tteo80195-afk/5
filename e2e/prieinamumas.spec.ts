import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { ANTSTOLIS, ATLEIDO, AVARIJA, MIRTIS, suBusena } from './pagalba.ts';

test.use({ serviceWorkers: 'block' });
const EKRANAI = ['#/', '#/s/sukciai', '#/s/atleido', '#/byla/t0', '#/byla/t1', '#/byla/t2', '#/byla/t3', '#/byla/t0/dok/dgk-prasymas', '#/byla/t0/lapas', '#/byla/t1/atsakas', '#/byla/t4', '#/byla/t4/dok/paaiskinimas-komisijai', '#/bylos', '#/pagalba', '#/saltiniai', '#/nustatymai', '#/nera'];
const BYLOS = [ATLEIDO, MIRTIS, ANTSTOLIS, AVARIJA, { ...ATLEIDO, atsakymai: { ...ATLEIDO.atsakymai, atsakas: 'atsisake', atsakas_data: '2026-12-22' }, uz: { vardas: 'Vardenė Pavardenė', padejejas: 'Vardenis', padejejo_tel: '+370 600 00000' } }];

// Ekranai dalimis, kad lėtoji patikra suktųsi lygiagrečiai; patikrinami visi.
for (const tema of ['sviesi', 'tamsi']) for (const dalis of [0, 1, 2]) {
  test(`WCAG AA (axe), ${tema} tema, ${dalis + 1} dalis`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.clock.setFixedTime(new Date('2026-12-28T10:00:00+02:00'));
    await suBusena(page, { bylos: BYLOS, nustatymai: { tema } });
    const rasta: string[] = [];
    for (const e of EKRANAI.filter((_, i) => i % 3 === dalis)) {
      await page.goto('/' + e);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
      const r = await new AxeBuilder({ page: page as never }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
      rasta.push(...r.violations.flatMap((v) => v.nodes.slice(0, 3).map((n) => `${e} ${v.id}: ${n.target} ${n.failureSummary?.split('\n')[1] ?? ''}`)));
    }
    expect(rasta).toEqual([]);
  });
}

test('labai didelis tekstas ir 320 px plotis neišstumia turinio į šoną', async ({ page }) => {
  await suBusena(page, { bylos: BYLOS, nustatymai: { tekstas: 'labai_didelis' } });
  await page.setViewportSize({ width: 320, height: 700 });
  const platus: string[] = [];
  for (const e of EKRANAI) {
    await page.goto('/' + e);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
    const w = await page.evaluate(() => document.documentElement.scrollWidth);
    if (w > 320) platus.push(`${e}: ${w}`);
  }
  expect(platus).toEqual([]);
});

test('mygtukai ir nuorodos pakankamai dideli pirštui', async ({ page }) => {
  await suBusena(page, { bylos: BYLOS });
  for (const e of ['#/', '#/s/atleido', '#/byla/t1', '#/nustatymai']) {
    await page.goto('/' + e);
    const mazi = await page.locator('button:visible, a.mygtukas:visible, summary:visible, nav a:visible, label:has(input:visible)').evaluateAll((x) =>
      x.filter((y) => y.getBoundingClientRect().height < 44).map((y) => `${y.textContent} ${y.getBoundingClientRect().height}`));
    expect(mazi, e).toEqual([]);
  }
});

test('klausimą galima atsakyti vien klaviatūra', async ({ page }) => {
  await page.goto('/#/s/kaimynas');
  const b = page.getByRole('button', { name: /triukšmauja/ });
  for (let i = 0; i < 20 && !(await b.evaluate((x) => x === document.activeElement)); i++) await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Kada triukšmauja?' })).toBeFocused();
});
