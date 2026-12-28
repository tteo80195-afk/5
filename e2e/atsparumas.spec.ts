import { expect, test } from '@playwright/test';
import { ATLEIDO, suBusena } from './pagalba.ts';

test.use({ serviceWorkers: 'block' });
const RAKTAS = 'ka-daryti-kai:1';

test('sugadinti duomenys nesugriauna programos, o geri planai lieka', async ({ page }) => {
  const gera = { id: 'geras', sukurta: '2026-12-28', ...ATLEIDO };
  for (const x of ['{blogas', '[]', '5', JSON.stringify({ bylos: 'x', juodrasciai: 3, nustatymai: null }), JSON.stringify({ bylos: [null, {}, gera] })]) {
    await page.goto('/');
    await page.evaluate(([r, v]) => localStorage.setItem(r!, v!), [RAKTAS, x]);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Ką daryti');
  }
  await page.goto('/#/byla/geras');
  await page.evaluate(() => document.querySelectorAll('.planas details').forEach((d) => { (d as HTMLDetailsElement).open = true; }));
  await expect(page.locator('#terminai time').first()).toBeVisible();
});

test('kai naršyklė neleidžia saugoti, žmogus apie tai sužino ir planą vis tiek gauna', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('pilna', 'QuotaExceededError'); }; });
  await page.goto('/#/s/kaimynas');
  await page.getByRole('button', { name: /triukšmauja/ }).click();
  await expect(page.getByRole('alert')).toContainText('neleidžia saugoti');
  await page.locator('.atsakymai button').first().click();
  await expect(page.locator('.atsakymai button, .planas').first()).toBeVisible();
});

test('sugadinta nuoroda parodo paaiškinimą, o ne tuščią langą', async ({ page }) => {
  for (const h of ['#/%E0%A4%A', '#/s/tokios-nera', '#/byla/x', '#/s/atleido/99']) {
    await page.goto('/' + h);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
});

test('anksčiau įrašyti dokumento duomenys randami atidarius iš naujo', async ({ page }) => {
  await suBusena(page, { bylos: [{ ...ATLEIDO, dokumentai: { 'dgk-prasymas': { pareigos: 'vairuotoja' } } }] });
  await page.goto('/#/byla/t0/dok/dgk-prasymas');
  await expect(page.getByLabel('Tavo pareigos')).toHaveValue('vairuotoja');
});
