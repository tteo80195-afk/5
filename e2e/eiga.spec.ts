import { expect, test } from '@playwright/test';
import { ATLEIDO, suBusena } from './pagalba.ts';

test.use({ serviceWorkers: 'block' });
test.beforeEach(({ page }) => page.clock.setFixedTime(new Date('2026-12-28T10:00:00+02:00')));

/** Dvylika priėmimo kelių: „kita pusė atsisakė“ → naujas planas ir antras raštas. */
const KELIAI: [string, object, RegExp, RegExp, RegExp, RegExp][] = [
  ['nesumokejo', { padetis: 'dirbu', kiek: 'maziau2', diena: '2026-12-10', prasei: 'ne' }, /Atsisakė mokėti/, /komisij/i, /komisij/i, /Atsisakymą gavau 2026 m\. gruodžio 27 d\./],
  ['atleido', ATLEIDO.atsakymai, /Darbdavys nesutinka/, /paaiškinimą/, /Paaiškinimas darbo ginčų komisijai/, /mano reikalavimų nepripažįsta/],
  ['pardavejas', { kur: 'internetu', kas_internetu: 'persigalvojau', gavimo_data: '2026-12-20', rasei_atsisakymas: 'ne' }, /Atsisakė/, /./, /vartotojų/i, /Pardavėjas atsisakė/],
  ['depozitas', { issikraustei: 'taip', nuomotojas: 'zmogus', priezastis: 'zala', rasei: 'ne' }, /Atsisakė grąžinti/, /Laikas kreiptis toliau/, /teism/i, /depozit/i],
  ['eismo-ivykis', { kada: 'veliau', kaltas: 'kitas', ivykio_data: '2026-12-10', draudikas: 'laukiu' }, /Atsisakė mokėti/, /./, /Skundas/, /sprendim/i],
  ['skrydis', { kas: 'atsauke', kryptis: 'is_es', atstumas: 'vidutinis', pranese: 'velai' }, /Atsisakė mokėti/, /./, /Skundas/i, /oro linij/i],
  ['skyrybos', { saugu: 'taip', sutariate: 'nekalbejome', vaikai: 'taip', metai: 'taip', skyrium: 'ne', kelias: 'susitarti' }, /Nesutinka skirtis/, /./, /teisininkui/i, /./],
  ['islaikymas', { kas: 'negaunu', priteista: 'ne', saugu: 'taip', tevyste: 'taip', mediacija: 'ne' }, /Atsisakė mokėti/, /reikia mediacijos/, /skirti mediatorių/, /prašau išduoti pažymą/],
  ['skola', { irodymas: 'pavedimas', diena: 'praejo', rasei: 'ne' }, /Atsisakė/, /teismo įsakymo/, /teismo įsakymo/i, /Paskolos diena/],
  ['dokumentai', { ka: 'pinigine', kaip: 'pavoge', kur: 'lietuvoje' }, /Atsisakė išduoti/, /./, /./, /prašau/i],
  ['nedarbas', { registruota: 'ne', kaip: 'darbdavys', stazas: 'taip', kliutis: 'ne' }, /„Sodra“ atsisakė/, /valdybai/, /Skundas „Sodros“ valdybai/, /Panaikinti šį sprendimą/],
  ['kaimynas', { kas: 'uzliejo', bega: 'ne', is_kur: 'butas', kas_virsuje: 'iranga', uzliejimo_data: '2026-12-10', draustas: 'ne' }, /Atsisakė, sako, kad ne jo kaltė/, /antrą/, /Antras, griežtesnis raštas/, /Su tuo nesutinku/],
];
for (const [situacija, atsakymai, atsakas, antraste, rastas, tekstas] of KELIAI) {
  test(`${situacija}: kita pusė atsisakė, planas ir raštas pasikeičia`, async ({ page }) => {
    await suBusena(page, { bylos: [{ situacija, atsakymai }] });
    await page.goto('/#/bylos');
    await page.locator('.bylu-sarasas a.mygtukas').click();
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).not.toHaveText('Mano bylos');
    const pries = await h1.innerText();
    await page.locator('#atsakas').getByRole('button', { name: atsakas }).click();
    await page.locator('#atsakas').getByRole('button', { name: 'Vakar' }).click();
    await expect(h1).not.toHaveText(pries);
    await expect(h1).toHaveText(antraste);
    await expect(h1).toBeFocused();
    await expect(page.locator('.kas-atsakyta')).toContainText('gruodžio 27 d.');
    const pirmas = page.locator('#dokumentai .korteles a').first();
    await expect(pirmas).toContainText(rastas);
    await pirmas.click();
    await expect(page.getByRole('region', { name: 'Dokumento peržiūra' })).toContainText(tekstas);
    // Klaida pataisoma: grįžta pradinis planas.
    await page.getByRole('link', { name: 'Grįžti į planą' }).click();
    await page.locator('.kas-atsakyta').getByRole('button', { name: /Keisti/ }).click();
    await expect(h1).toHaveText(pries);
  });
}

test('derybos: terminas lieka, o jau įrašytas darbdavys persikelia į antrą raštą', async ({ page }) => {
  await suBusena(page, { bylos: [{ situacija: 'nesumokejo', atsakymai: { padetis: 'dirbu', kiek: 'maziau2', diena: '2026-12-10', prasei: 'ne' }, dokumentai: { reikalavimas: { darbdavys: 'UAB „Bandymas“', suma: '850' } } }] });
  await page.goto('/#/byla/t0/atsakas');
  const data = await page.locator('.artimiausias strong').innerText();
  await page.getByRole('button', { name: /Siūlo tik dalį/ }).click();
  await page.getByRole('button', { name: 'Šiandien' }).click();
  await expect(page.locator('.artimiausias strong')).toHaveText(data);
  await page.locator('#dokumentai').getByRole('link', { name: /Atsakymas į pasiūlymą/ }).click();
  await expect(page.getByLabel('Darbdavio pavadinimas')).toHaveValue('UAB „Bandymas“');
  await page.getByLabel('Imu kaip dalį, likusios sumos neatsisakau').check();
  await page.getByLabel('Kiek siūlo (eurais)').fill('400');
  await expect(page.getByRole('region', { name: 'Dokumento peržiūra' })).toContainText('Likusios dalies neatsisakau');
  // Ankstesnis raštas lieka toks, koks buvo.
  await page.goto('/#/byla/t0/dok/reikalavimas');
  await expect(page.getByRole('region', { name: 'Dokumento peržiūra' })).toContainText('UAB „Bandymas“');
});

test('eiga tęsiasi: pardavėjas atsisakė, tada nepadėjo ir tarnyba', async ({ page }) => {
  await suBusena(page, { bylos: [{ situacija: 'pardavejas', atsakymai: { kur: 'internetu', kas_internetu: 'persigalvojau', gavimo_data: '2026-12-01', rasei_atsisakymas: 'ne', atsakas: 'atsisake', atsakas_data: '2026-12-10' } }] });
  await page.goto('/#/byla/t0/atsakas');
  await page.getByRole('button', { name: /Nusprendė ne mano naudai/ }).click();
  await page.getByRole('button', { name: 'Šiandien' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('teisininką');
  await expect(page.locator('.kas-atsakyta li')).toHaveCount(2);
  await page.reload();
  await expect(page.locator('.kas-atsakyta li')).toHaveCount(2);
});

test('įrodymai: pažymėtas lieka pažymėtas', async ({ page }) => {
  await suBusena(page, { bylos: [ATLEIDO] });
  await page.goto('/#/byla/t0');
  await page.getByText('Išsaugok šiandien, kol nedingo').click();
  await page.locator('#irodymai input').first().check();
  await page.reload();
  await expect(page.locator('#irodymai summary')).toContainText('(1 iš');
});

test('pildoma už močiutę: raštas jos vardu, o savo duomenys nepasikeičia', async ({ page }) => {
  await page.goto('/#/s/bauda');
  await page.getByLabel(/Pildau už kitą žmogų/).check();
  await page.getByLabel(/Kam padedi/).fill('Vardenė Pavardenė');
  await page.getByLabel('Kuo tu vardu').fill('Vardenis');
  await page.getByLabel(/Tavo telefonas/).fill('+370 600 00000');
  await page.locator('.atsakymai button').first().click();
  await expect(page.locator('.uz-zyma')).toContainText('Vardenė Pavardenė');
  for (let i = 0; i < 6 && !/byla/.test(page.url()); i++) {
    const data = page.getByRole('button', { name: 'Vakar' });
    await (await data.count() ? data : page.locator('.atsakymai button').first()).click();
    await page.waitForTimeout(50);
  }
  await expect(page.locator('.skydas .tema')).toContainText('Kam: Vardenė Pavardenė');
  await page.locator('#dokumentai summary').click();
  await page.locator('#dokumentai .korteles a').first().click();
  await expect(page.getByRole('region', { name: 'Dokumento peržiūra' })).toContainText('Vardenė Pavardenė ______');
  await page.getByLabel('Šio žmogaus adresas').fill('Gatvės g. 1, Miestas');
  const b = await page.evaluate(() => JSON.parse(localStorage.getItem('ka-daryti-kai:1')!));
  expect(b.siuntejas).toEqual({});
  expect(b.bylos[0].uz.adresas).toBe('Gatvės g. 1, Miestas');
});

test('planas viename A4 lape didelėmis raidėmis', async ({ page, browserName }) => {
  await suBusena(page, { bylos: [{ ...ATLEIDO, uz: { vardas: 'Vardenė Pavardenė', padejejas: 'Vardenis', padejejo_tel: '+370 600 00000' } }] });
  await page.goto('/#/byla/t0/lapas');
  const lapas = page.locator('.a4');
  await expect(lapas).toContainText('Skambink: Vardenis +370 600 00000');
  expect(await lapas.evaluate((x) => [parseFloat(x.style.fontSize) >= 18, x.scrollHeight <= x.clientHeight, x.querySelectorAll('li:not([hidden])').length >= 3])).toEqual([true, true, true]);
  if (browserName !== 'chromium') return;
  const { PDFDocument } = await import('pdf-lib');
  expect((await PDFDocument.load(await page.pdf({ preferCSSPageSize: true, format: 'A4' }))).getPageCount()).toBe(1);
});

test('suskleistas planas telefone trumpas, o pirmas darbas su mygtuku matomas greitai (U24)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await suBusena(page, { bylos: [ATLEIDO, { situacija: 'atleido', atsakymai: { kaip: 'nera_darbo', kada: '2026-11-20', pradzia_darbo: '2019-05-06', apsauga: 'nestumas,vaikas14,sergu', paskutine: '2026-11-28', tikslas: 'gincyti' } }] });
  for (const t of ['t0', 't1']) {
    await page.goto(`/#/byla/${t}`);
    await expect(page.locator('.pradek .darbai > li')).toHaveCount(3);
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(3200);
    expect(await page.locator('.pradek .mygtukas').first().evaluate((x) => x.getBoundingClientRect().top + scrollY)).toBeLessThan(844 * 1.5);
  }
});
