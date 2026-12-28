import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { suBusena } from './pagalba.ts';

test.use({ serviceWorkers: 'block' });
test.beforeEach(({ page }) => page.clock.setFixedTime(new Date('2026-12-28T10:00:00+02:00')));

const ATLEIDO = { situacija: 'atleido', atsakymai: { kaip: 'kalte', kada: '2026-12-10', pradzia_darbo: '2021-03-01', apsauga: 'ne', paskutine: '2026-12-15', tikslas: 'gincyti' }, dokumentai: { 'dgk-prasymas': { darbdavys: 'UAB „Bandymas“' } } };
const NUOTRAUKOS = process.env.NUOTRAUKOS;
const foto = async (page: import('@playwright/test').Page, vardas: string) => { if (NUOTRAUKOS) await page.screenshot({ path: `${NUOTRAUKOS}/${vardas}-${page.viewportSize()!.width}.png`, fullPage: true }); };

test('„Einu į įstaigą“: ką pasiimti, ką pasakyti, užrašai lieka, o spausdinasi vienas lapas', async ({ page, browserName }) => {
  await suBusena(page, { bylos: [ATLEIDO] });
  await page.goto('/#/byla/t0');
  const k = page.locator('#langelis');
  await k.getByText('Einu į įstaigą').click();
  await expect(k.locator('.pasiimk')).toContainText('Prašymas darbo ginčų komisijai');
  await expect(k.locator('.pasiimk')).toContainText('Asmens dokumentą');
  await expect(k.locator('blockquote').first()).toContainText('Prašau jį priimti ir užregistruoti');
  await k.getByLabel('Darbuotojo vardas ir pavardė').fill('Vardenė');
  await k.getByLabel('Vizito diena').fill('2026-12-28');
  await k.getByLabel('Registracijos numeris').fill('AB-15');
  await k.getByLabel('Ką pažadėjo ir iki kada').fill('Atsakyti iki sausio 15 d.');
  await foto(page, 'langelis');
  expect((await new AxeBuilder({ page: page as never }).analyze()).violations.map((v) => v.id)).toEqual([]);
  for (const b of await k.locator('button, input, summary, .radijai label, .pasiimk a').all()) if (await b.isVisible() && (await b.getAttribute('type')) !== 'radio') expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
  // Kita įstaiga turi savo užrašus.
  await k.getByText('Į Užimtumo tarnybą').click();
  await expect(k.getByLabel('Registracijos numeris')).toHaveValue('');
  await page.reload();
  await expect(k.locator('summary').first()).toContainText('yra užrašų');
  await k.getByText('Einu į įstaigą').click();
  await expect(k.getByLabel('Registracijos numeris')).toHaveValue('AB-15');
  if (browserName !== 'chromium') return;
  await page.evaluate(() => { window.print = () => {}; });
  await k.getByRole('button', { name: 'Spausdinti šį lapą' }).click();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.pradek')).toBeHidden();
  await expect(k.getByLabel('Registracijos numeris')).toBeVisible();
  await foto(page, 'langelis-spauda');
  const { PDFDocument } = await import('pdf-lib');
  expect((await PDFDocument.load(await page.pdf({ preferCSSPageSize: true, format: 'A4' }))).getPageCount()).toBe(1);
});

test('pagalbininkui: įgaliojimas ir savi žodžiai, o kur gresia smurtas, kortelės nėra', async ({ page }) => {
  await suBusena(page, { bylos: [{ ...ATLEIDO, uz: { vardas: 'Vardenė Pavardenė' } }, { situacija: 'skyrybos', atsakymai: { saugu: 'ne' } }] });
  await page.goto('/#/byla/t0');
  await page.locator('#langelis').getByText('Einu į įstaigą').click();
  await expect(page.locator('#langelis .pasiimk')).toContainText('Įgaliojimą');
  await expect(page.locator('#langelis blockquote').first()).toContainText('Padedu kitam žmogui: Vardenė Pavardenė.');
  await page.goto('/#/byla/t1');
  await expect(page.locator('.planas h1')).toBeVisible();
  await expect(page.locator('#langelis, .susije')).toHaveCount(0);
});

test('„Gal nutiko ir tai?“: duomenys persikelia, matosi ir keičiasi, o terminai lieka vienoje juostoje', async ({ page }) => {
  await suBusena(page, { bylos: [ATLEIDO] });
  await page.goto('/#/byla/t0');
  await expect(page.locator('.susije li')).toHaveCount(2);
  await foto(page, 'susije');
  await page.getByRole('button', { name: 'Darbdavys nesumokėjo visų pinigų' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ar jau prašei pinigų raštu?');
  const perkelta = page.locator('.perkelta');
  await expect(perkelta).toContainText('Jau nedirbu');
  await expect(perkelta).toContainText('gruodžio 15 d.');
  await expect(perkelta).toContainText('UAB „Bandymas“');
  await foto(page, 'perkelta');
  expect((await new AxeBuilder({ page: page as never }).analyze()).violations.map((v) => v.id)).toEqual([]);
  await perkelta.getByRole('link', { name: /Kurią dieną turėjai gauti/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kurią dieną turėjai gauti pinigus?');
  await page.getByLabel('Arba pasirink dieną').fill('2026-12-16');
  await page.getByRole('button', { name: 'Toliau' }).click();
  await page.getByRole('button', { name: /Ne, tik žodžiu/ }).click();
  await page.locator('#dokumentai summary').click();
  await page.locator('#dokumentai .korteles a').first().click();
  await expect(page.getByLabel('Darbdavio pavadinimas')).toHaveValue('UAB „Bandymas“');
  await expect(page.locator('.dok-forma')).toContainText('Iš plano „Atleido iš darbo“ perkėlėme');
  await page.getByLabel('Darbdavio pavadinimas').fill('UAB „Kita“');
  await expect(page.locator('.dok-forma')).not.toContainText('perkėlėme');
  await page.goto('/#/bylos');
  await expect(page.getByRole('heading', { name: 'Visų planų terminai pagal dieną' })).toBeVisible();
  const eilutes = page.locator('.termino-eilute');
  await expect(eilutes.filter({ hasText: 'Atleido iš darbo' })).not.toHaveCount(0);
  await expect(eilutes.filter({ hasText: 'Darbdavys nesumokėjo' })).not.toHaveCount(0);
  await foto(page, 'bylos');
  await page.goto('/#/byla/t0');
  await expect(page.locator('.susije')).toContainText('Tavo kitas planas: Darbdavys nesumokėjo');
});
