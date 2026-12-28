import { expect, test } from '@playwright/test';
import { suBusena } from './pagalba.ts';

test.use({ serviceWorkers: 'block' });
test.beforeEach(({ page }) => page.clock.setFixedTime(new Date('2026-12-28T10:00:00+02:00')));
const saugykla = (page: import('@playwright/test').Page) => page.evaluate(() => JSON.parse(localStorage.getItem('ka-daryti-kai:1')!));

test('naršyklės „Atgal“ taiso tą bylą, kurios planas buvo atvertas', async ({ page }) => {
  await suBusena(page);
  const eik = async (kas: RegExp[]) => {
    await page.goto('/#/s/kaimynas');
    for (const x of kas) await page.locator('.atsakymai button', { hasText: x }).click();
    await expect(page).toHaveURL(/#\/byla\//);
    return page.url();
  };
  await page.goto('/#/s/kaimynas');
  const h1 = page.getByRole('heading', { level: 1 });
  const pirmas = await h1.innerText();
  const a = await eik([/triukšmauja/, /^Dieną/]);
  await page.goto('/#/');
  const b = await eik([/triukšmauja/, /^Dabar/]);
  expect(a).not.toBe(b);
  // Atgal per antrą bylą iki pirmosios plano, tada dar kartą – į jos klausimą.
  for (let i = 0; i < 12 && page.url() !== a; i += 1) await page.goBack();
  await expect(page).toHaveURL(a);
  await page.goBack();
  await expect(h1).not.toHaveText(pirmas);
  await expect(page.locator('button.pasirinktas')).toContainText(/Dieną/);
  const pries = (await saugykla(page)).bylos;
  await page.locator('.atsakymai button', { hasText: /^Nuolat/ }).click();
  await expect(page).toHaveURL(a);
  const po = (await saugykla(page)).bylos;
  const kita = (x: { id: string }[]) => x.find((y) => b.endsWith(y.id));
  expect(po).toHaveLength(2);
  expect(kita(po)).toEqual(kita(pries));
});

test('grįžus atgal ir pakeitus pirmą atsakymą, tolesni pasirinkimai lieka pažymėti', async ({ page }) => {
  await suBusena(page);
  await page.goto('/#/s/atleido');
  await page.locator('.atsakymai button').first().click();
  await page.getByRole('button', { name: 'Vakar' }).click();
  await page.locator('.kelrodis a').click();
  await expect(page.locator('#data')).toHaveValue('2026-12-27');
  await page.locator('.kelrodis a').click();
  await expect(page.locator('button.pasirinktas')).toHaveCount(1);
  await page.locator('.atsakymai button').nth(1).click();
  await expect(page.locator('#data')).toHaveValue('2026-12-27');
});

test('fokusas nenukrenta į puslapio pradžią', async ({ page }) => {
  await suBusena(page, { bylos: [{ situacija: 'skola', atsakymai: { irodymas: 'pavedimas', diena: 'praejo', rasei: 'ne' } }] });
  await page.goto('/#/byla/t0/atsakas');
  await page.locator('#atsakas').getByRole('button', { name: /Atsisakė/ }).click();
  await expect(page.locator('.atsako-diena h3')).toBeFocused();
  await page.locator('#atsakas').getByRole('button', { name: 'Vakar' }).click();
  await expect(page.locator('main h1')).toBeFocused();
  await expect(page.locator('.kas-atsakyta')).toContainText('kreipeisi 2026 m. gruodžio 27 d.');
  const darbai = page.locator('.pradek input[type=checkbox]');
  for (let i = 0; i < await darbai.count(); i += 1) await darbai.nth(i).check();
  await page.getByRole('button', { name: /Rodyti kitus darbus/ }).click();
  await expect(page.locator('#m-h')).toBeFocused();
  page.on('dialog', (d) => d.accept());
  await page.goto('/#/bylos');
  await page.getByRole('button', { name: /Ištrinti planą/ }).click();
  await expect(page.locator('main h1')).toBeFocused();
});

test('atsakymo diena negali būti ankstesnė už patį įvykį', async ({ page }) => {
  await suBusena(page, { bylos: [{ situacija: 'nesumokejo', atsakymai: { padetis: 'dirbu', kiek: 'maziau2', diena: '2026-12-10', prasei: 'ne' } }] });
  await page.goto('/#/byla/t0/atsakas');
  await page.locator('#atsakas').getByRole('button', { name: /Atsisakė mokėti/ }).click();
  await page.locator('#data').fill('2020-01-05');
  await page.locator('#atsakas').getByRole('button', { name: 'Toliau' }).click();
  await expect(page.locator('#data-klaida')).toContainText('per ankstyva');
  await page.goto('/#/byla/t0');
  await expect(page.locator('.pradek')).toContainText('Nusiųsk darbdaviui raštą');
  await page.goto('/#/byla/t0/dok/reikalavimas');
  await page.getByLabel(/Iki kada lauksi/).fill('2026-12-05');
  await expect(page.locator('.dok-forma .klaida')).toContainText('Ši diena jau praėjo');
  await expect(page.locator('.truksta')).toContainText('Patikrink datą');
});

test('pildant už kitą: asmens kodas prašomas to žmogaus, o netyčia nuimta varnelė duomenų neištrina', async ({ page }) => {
  await suBusena(page, { bylos: [{ situacija: 'atleido', atsakymai: { kaip: 'kalte', kada: '2026-12-21', pradzia_darbo: '2021-03-01', apsauga: 'ne', paskutine: '2026-12-30', tikslas: 'gincyti' }, uz: { vardas: 'Vardenė Pavardenė', padejejas: 'Vardenis' } }] });
  await page.goto('/#/byla/t0/dok/dgk-prasymas');
  await expect(page.getByLabel('Šio žmogaus asmens kodas')).toBeVisible();
  await expect(page.locator('.dok-forma')).not.toContainText('Tavo asmens kodas');
  await page.goto('/#/byla/t0');
  const v = page.getByLabel(/Pildau už kitą žmogų/);
  await v.uncheck();
  await expect(page.locator('#uz-vardas')).toHaveCount(0);
  await v.check();
  await expect(page.locator('#uz-vardas')).toHaveValue('Vardenė Pavardenė');
  await expect(page.locator('#uz-padejejas')).toHaveValue('Vardenis');
});

test('nebaigtas kito žmogaus klausimynas netampa mano', async ({ page }) => {
  await suBusena(page);
  await page.goto('/#/s/bauda');
  await page.getByLabel(/Pildau už kitą žmogų/).check();
  await page.locator('#uz-vardas').fill('Vardenė Pavardenė');
  await page.goto('/#/');
  await page.locator('a[href="#/s/bauda"]').first().click();
  await expect(page.getByLabel(/Pildau už kitą žmogų/)).not.toBeChecked();
});

test('atliktas terminas nebekeliauja į kalendorių, o praėjusi priminimo diena nepriimama', async ({ page }) => {
  await suBusena(page, { bylos: [{ situacija: 'nesumokejo', atsakymai: { padetis: 'dirbu', kiek: 'maziau2', diena: '2026-12-10', prasei: 'ne' } }] });
  await page.goto('/#/byla/t0');
  await page.locator('.planas h1').waitFor();
  await page.evaluate(() => document.querySelectorAll('.planas details').forEach((d) => { (d as HTMLDetailsElement).open = true; }));
  await expect(page.getByRole('button', { name: 'Įdėti į kalendorių' })).toBeVisible();
  for (const x of await page.locator('.terminas .padaryta input').all()) await x.check();
  await expect(page.getByRole('button', { name: 'Įdėti į kalendorių' })).toHaveCount(0);
  await page.locator('#pr-t').fill('Paskambinti');
  await page.locator('#pr-d').fill('2026-12-01');
  await page.getByRole('button', { name: 'Pridėti', exact: true }).click();
  await expect(page.locator('.savi .klaida')).toContainText('jau praėjo');
});

test('U44: prie kitos pusės „pasitikrink“ nerodoma, o prie teiginio lieka', async ({ page }) => {
  await suBusena(page, { bylos: [{ situacija: 'skola', atsakymai: { irodymas: 'pavedimas', diena: 'praejo', rasei: 'ne' } }] });
  await page.goto('/#/byla/t0');
  await expect(page.locator('summary', { hasText: 'Kur kreiptis: Skolininkas' }).first()).not.toContainText('pasitikrink');
  await expect(page.locator('.pradek summary .zyma')).toHaveCount(1);
});
