import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { atverk } from './pagalba.ts';

let aplankas: string, adresas: string;
// Failas susikuria iš dabartinio kodo: įkeltas `paleisti/ka-daryti-kai.html` gali būti senesnis.
test.beforeAll(() => {
  aplankas = mkdtempSync(join(tmpdir(), 'vienas-failas-'));
  const failas = join(aplankas, 'ka-daryti-kai.html');
  execFileSync(process.execPath, ['irankiai/vienas-failas.ts', failas], { stdio: 'pipe' });
  adresas = pathToFileURL(failas).href;
});
test.afterAll(() => rmSync(aplankas, { recursive: true, force: true }));

test('vienas failas iš disko be interneto: paieška, planas, kalendorius, PDF, Word, išsaugojimas', async ({ page, context }) => {
  await context.setOffline(true);
  await page.clock.setFixedTime(new Date('2026-12-28T10:00:00+02:00'));
  const klaidos: string[] = [], tinklas: string[] = [];
  page.on('pageerror', (e) => klaidos.push(e.message));
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && klaidos.push(m.text()));
  page.on('request', (r) => { if (!/^(data|blob):/.test(r.url()) && r.url().split('#')[0] !== adresas) tinklas.push(r.url()); });
  const atsisiusk = async (mygtukas: string | RegExp) => {
    const [f] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: mygtukas }).click()]);
    return { vardas: f.suggestedFilename(), turinys: readFileSync(await f.path()) };
  };

  await page.goto(adresas);
  await page.getByRole('searchbox').fill('gavau laiska nuo antstolio');
  await page.getByRole('searchbox').press('Enter');
  await expect(page).toHaveURL(/#\/s\/antstolis/);
  await page.getByRole('button', { name: /Gavau antstolio raginimą/ }).click();
  await page.getByRole('button', { name: 'Vakar' }).click();
  await page.getByRole('button', { name: /čia klaida/ }).click();
  await expect(page).toHaveURL(/#\/byla\//);
  await atverk(page);
  expect(await page.evaluate(() => document.fonts.check('16px "Atkinson Hyperlegible Next Variable"', 'ąžuolas'))).toBe(true);

  const ics = await atsisiusk(/Įdėti į kalendorių/);
  expect(ics.vardas).toMatch(/\.ics$/);
  expect(ics.turinys.toString()).toContain('BEGIN:VEVENT');

  await page.getByRole('link', { name: /Paruošti: Skundas/ }).first().click();
  await page.getByLabel('Tavo vardas ir pavardė').fill('Ąžuolas Žėkas');
  const pdf = await atsisiusk('Atsisiųsti PDF');
  expect(pdf.vardas).toMatch(/\.pdf$/);
  expect(pdf.turinys.subarray(0, 5).toString()).toBe('%PDF-');
  // Abu dokumento šriftai tikrai įdėti: be jų dingtų lietuviškos raidės.
  expect(pdf.turinys.length).toBeGreaterThan(60_000);
  const word = await atsisiusk('Atsisiųsti Word (.docx)');
  expect(word.vardas).toMatch(/\.docx$/);
  expect(word.turinys.subarray(0, 2).toString()).toBe('PK');

  await page.reload();
  await expect(page.getByLabel('Tavo vardas ir pavardė')).toHaveValue('Ąžuolas Žėkas');
  await page.goto(adresas + '#/bylos');
  await expect(page.locator('main a[href^="#/byla/"]').first()).toBeVisible();
  expect(klaidos).toEqual([]);
  expect(tinklas).toEqual([]);
});
