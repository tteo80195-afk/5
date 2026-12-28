import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { atverk, ATLEIDO, suBusena } from './pagalba.ts';

test.use({ serviceWorkers: 'block' });

test('nuo paieškos iki atsisiųsto dokumento', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-28T10:00:00+02:00'));
  const klaidos: string[] = [];
  page.on('pageerror', (e) => klaidos.push(e.message));
  page.on('console', (m) => m.type() === 'error' && klaidos.push(m.text()));
  await page.goto('/');
  await page.getByRole('searchbox').fill('gavau laiska nuo antstolio');
  await page.getByRole('searchbox').press('Enter');
  await expect(page).toHaveURL(/#\/s\/antstolis/);
  await page.getByRole('button', { name: /Gavau antstolio raginimą/ }).click();
  await page.getByRole('button', { name: 'Vakar' }).click();
  await page.getByRole('button', { name: /čia klaida/ }).click();
  await expect(page).toHaveURL(/#\/byla\//);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Išsiaiškink');

  await atverk(page);
  // Gauta sekmadienį, gruodžio 27: 20 dienų baigiasi šeštadienį, sausio 16, todėl pirmadienis, sausio 18.
  await expect(page.locator('#terminai time[datetime="2027-01-18"]')).toBeVisible();
  const [ics] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Įdėti į kalendorių/ }).click()]);
  expect(ics.suggestedFilename()).toMatch(/\.ics$/);
  expect(readFileSync(await ics.path(), 'utf8')).toContain('DTSTART;VALUE=DATE:20270118');

  await page.getByRole('link', { name: /Paruošti: Skundas/ }).first().click();
  await page.getByLabel('Tavo vardas ir pavardė').fill('Ąžuolas Žėkas');
  await page.getByLabel('Bylos numeris').fill('0000/26/00001');
  await expect(page.getByRole('region', { name: 'Dokumento peržiūra' })).toContainText('Ąžuolas Žėkas');
  for (const [mygtukas, pradzia] of [['Atsisiųsti Word (.docx)', 'PK'], ['Atsisiųsti PDF', '%PDF']] as const) {
    const [f] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: mygtukas }).click()]);
    const t = readFileSync(await f.path());
    expect(t.subarray(0, pradzia.length).toString()).toBe(pradzia);
    expect(t.length).toBeGreaterThan(5000);
  }

  // Atnaujinus puslapį niekas nedingsta.
  await page.reload();
  await expect(page.getByLabel('Bylos numeris')).toHaveValue('0000/26/00001');
  await page.goto('/#/bylos');
  await expect(page.getByRole('main')).toContainText('Antstolis arba skola');
  expect(klaidos).toEqual([]);
});

test('mygtukas „atgal“ grąžina į ankstesnį klausimą su atsakymu', async ({ page }) => {
  await page.goto('/#/s/kaimynas');
  await page.getByRole('button', { name: /Užliejo mano butą/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ar vanduo dar bėga?');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kas nutiko?');
  await expect(page.getByRole('button', { name: /Užliejo mano butą/ })).toContainText('Tai pasirinkai anksčiau');
});

test('data iš ateities nepriimama, kai klausiama apie praeitį', async ({ page }) => {
  await page.goto('/#/s/gime');
  await page.getByRole('button', { name: /Taip, sveikiname/ }).click();
  await page.getByLabel('Arba pasirink dieną').fill('2099-01-01');
  await page.getByRole('button', { name: 'Toliau' }).click();
  await expect(page.getByRole('alert')).toContainText('dar neatėjo');
});

test('atlikti darbai, savas priminimas ir ištrynimas', async ({ page }) => {
  await suBusena(page, { bylos: [ATLEIDO] });
  await page.goto('/#/byla/t0');
  const pirmas = page.locator('.pradek input[type=checkbox]').first();
  const tekstas = await page.locator('.pradek li label').first().innerText();
  await pirmas.check();
  await atverk(page);
  await page.getByLabel('Ką priminti').fill('Paskambinti Onai');
  await page.getByLabel('Kurią dieną').fill('2099-01-04');
  await page.getByRole('button', { name: 'Pridėti', exact: true }).click();
  await page.reload();
  await atverk(page);
  await expect(page.locator('.darbai li.atlikta label', { hasText: tekstas })).toHaveCount(1);
  await expect(page.getByText('Paskambinti Onai')).toBeVisible();
  page.on('dialog', (d) => d.accept());
  await page.goto('/#/bylos');
  await page.getByRole('button', { name: /Ištrinti planą/ }).click();
  await expect(page.getByRole('link', { name: 'Pasirinkti, kas nutiko' })).toBeVisible();
});

test('visų situacijų pirmas klausimas atsidaro iš pradžios', async ({ page }) => {
  await page.goto('/');
  const nuorodos = await page.locator('.lenta a').evaluateAll((a) => a.map((x) => x.getAttribute('href')!));
  expect(nuorodos).toHaveLength(19);
  for (const n of nuorodos) {
    await page.goto('/' + n);
    await expect(page.locator('.atsakymai button, .datos-forma').first()).toBeVisible();
  }
});

test('spausdinant matosi ir „Vėliau“, o mygtukų nėra', async ({ page }) => {
  await suBusena(page, { bylos: [ATLEIDO] });
  await page.goto('/#/byla/t0');
  await page.locator('.planas h1').waitFor();
  await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.stotele.veliau li').first()).toBeVisible();
  await expect(page.locator('.planas .mygtukas:visible')).toHaveCount(0);
  await expect(page.locator('.virsus')).toBeHidden();
});

test('tolimas terminas nerodomas šalia „skambink dabar“, o išsaugoto plano data neslenka', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-30T10:00:00+02:00'));
  await suBusena(page, { bylos: [
    { situacija: 'sukciai', atsakymai: { kas: 'ne_as', kada_ne_as: '2026-12-27', bankas_ne_as: 'nesikreipiau' }, sukurta: '2026-12-28' },
    { situacija: 'eismo-ivykis', atsakymai: { kada: 'vietoje', suzeisti: 'taip' }, sukurta: '2026-12-23' },
  ] });
  await page.goto('/#/byla/t0');
  await atverk(page);
  await expect(page.locator('#terminai time').first()).toBeVisible();
  await expect(page.locator('.artimiausias')).toHaveCount(0);
  await page.goto('/#/byla/t1');
  await atverk(page);
  await expect(page.locator('#terminai time[datetime="2026-12-30"]')).toBeVisible();
});

test('atspausdintame plane yra telefono numeriai', async ({ page }) => {
  await suBusena(page, { bylos: [{ situacija: 'mirtis', atsakymai: { kada: 'anksciau', mirties_data: '2026-12-22', rupestis: 'palikimas', skolos: 'nezinau' } }] });
  await page.goto('/#/byla/t0');
  await expect(page.locator('.tik-spaudai').first()).toBeHidden();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.tik-spaudai', { hasText: 'tel. +370' }).first()).toBeVisible();
});

test('„Keisti atsakymus“ keičia būtent tą bylą, kuri atidaryta', async ({ page }) => {
  await suBusena(page, { bylos: [ATLEIDO, { ...ATLEIDO, atsakymai: { kaip: 'pats', pasirasei: 'ne' } }] });
  await page.goto('/#/byla/t1');
  await page.getByText('Ką atsakei (2)').click();
  await expect(page.locator('.tavo-atsakymai')).toContainText('Ne, dar nepasirašiau');
  await page.goto('/#/byla/t0');
  await page.getByRole('link', { name: 'Keisti atsakymus' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kaip tau atrodo?');
  await page.getByRole('button', { name: /Sutinku išeiti/ }).click();
  await expect(page).toHaveURL(/#\/byla\/t0$/);
  await page.goto('/#/byla/t1');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nieko nepasirašyk šiandien');
});

test('po pusmečio programa pati prašo pasitikrinti iš naujo', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-08-01T10:00:00+03:00'));
  await suBusena(page, { bylos: [ATLEIDO] });
  await page.goto('/#/byla/t0');
  await expect(page.getByText('Šio plano faktus tikrinome 2026 m. gruodžio 28 d.')).toBeVisible();
  await expect(page.locator('.zyma-patikrinta')).toHaveCount(0);
});

test('atleidimo plane pirmas darbas tas, kurio terminas šiandien; pažymimos kelios apsaugos', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-28T10:00:00+02:00'));
  await page.goto('/#/s/atleido');
  await page.getByRole('button', { name: /Darbdavio valia/ }).click();
  const data = async (d: string) => {
    const klausimas = (await page.getByRole('heading', { level: 1 }).textContent())!;
    await page.getByLabel('Arba pasirink dieną').fill(d);
    await page.getByRole('button', { name: 'Toliau' }).click();
    await expect(page.getByRole('heading', { level: 1 })).not.toHaveText(klausimas); // kitas klausimas gali būti irgi data
  };
  await data('2026-11-24');
  await data('2020-01-06');
  await page.getByRole('button', { name: 'Toliau' }).click();
  await expect(page.getByRole('alert')).toContainText('Pažymėk bent vieną');
  await page.getByLabel('Niekas netinka').check();
  await page.getByLabel(/Auginu vaiką iki 3 metų/).check();
  await expect(page.getByLabel('Niekas netinka')).not.toBeChecked();
  await page.getByLabel(/nedarbingumą/).check();
  await page.getByRole('button', { name: 'Toliau' }).click();
  await data('2026-11-28');
  await page.getByRole('button', { name: /Atleido neteisingai/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ginčyti atleidimą dar gali, bet laiko mažai');
  const pirmas = page.locator('li:has(> .veiksmo-kunas), :has(> .veiksmo-kunas)').first();
  await expect(pirmas).toContainText('Pateik prašymą darbo ginčų komisijai');
  await expect(pirmas).toContainText('Paskutinė diena – šiandien');
  await atverk(page);
  await expect(page.locator('#skaiciuokle')).toContainText('Įspėjo laiku');
  await page.getByLabel(/Vidutinis mėnesio atlyginimas/).fill('1500');
  await expect(page.locator('#skaiciuokle')).toContainText('bent 9\u00a0000,00\u00a0Eur');
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('1500');
});

test('asmens kodas patenka į dokumentą, bet ne į įrenginio atmintį', async ({ page }) => {
  await suBusena(page, { bylos: [ATLEIDO] });
  await page.goto('/#/byla/t0/dok/dgk-prasymas');
  const lapas = page.getByRole('region', { name: 'Dokumento peržiūra' });
  await expect(page.locator('.truksta')).toContainText('tavo asmens kodas');
  await page.getByLabel('Tavo asmens kodas').fill('00000000000');
  await page.getByLabel('Įmonės kodas').fill('123000321');
  await expect(lapas).toContainText('Asmens kodas arba gimimo data: 00000000000');
  await expect(lapas).toContainText('Ieškovas (-ė)');
  const atmintis = await page.evaluate(() => JSON.stringify(localStorage) + JSON.stringify(sessionStorage));
  expect(atmintis).toContain('123000321');
  expect(atmintis).not.toContain('00000000000');
  await page.reload();
  await expect(page.getByLabel('Tavo asmens kodas')).toHaveValue('');
});

test('pavojaus paieška rodo numerius vietoj situacijų', async ({ page }) => {
  await page.goto('/');
  const laukas = page.getByRole('searchbox');
  await laukas.fill('nebenoriu gyventi');
  await expect(page.getByRole('link', { name: /Vilties linija/ })).toHaveAttribute('href', 'tel:116123');
  await expect(page.getByRole('link', { name: 'Skambinti 112' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Situacijos' })).toHaveCount(0);
  await laukas.press('Enter');
  await expect(page).not.toHaveURL(/#\/s\//);
  await laukas.fill('smurtas namuose');
  await expect(page.getByRole('link', { name: /pagalbos centras/ })).toBeVisible();
  await expect(page.locator('main')).not.toContainText('Mirė artimas');
  await page.getByRole('button', { name: 'Ieškau kitko' }).click();
  await expect(page.getByRole('navigation', { name: 'Situacijos' })).toBeVisible();
  await laukas.fill('ismete is darbo');
  await expect(page.locator('.lenta a').first()).toContainText('Atleido iš darbo');
});

test('paieška rusiškai: randa situaciją ir ta kalba pasako, kad planas lietuviškas', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('searchbox').fill('меня уволили');
  await expect(page.getByRole('status')).toContainText('на литовском языке');
  await expect(page.getByRole('navigation', { name: 'Situacijos' }).getByRole('link').first()).toContainText('Меня уволили с работы');
  await page.getByRole('searchbox').press('Enter');
  await expect(page).toHaveURL(/#\/s\/atleido/);
});

test('netesybų skaičiuoklė: suma iškart, klaidos paaiškinamos, sumos neišsaugomos', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-28T10:00:00+02:00'));
  await suBusena(page, { bylos: [{ situacija: 'nesumokejo', atsakymai: { padetis: 'isejau', diena: '2026-10-28', prasei: 'atsisake' } }] });
  await page.goto('/#/byla/t0');
  await atverk(page);
  const sk = page.locator('#netesybos');
  await sk.getByLabel(/Vidutinis mėnesio atlyginimas/).fill('2000');
  await sk.getByLabel('Kiek liko skolingi').fill('500');
  await expect(sk).toContainText('Apie 1\u00a0000,00\u00a0Eur');
  await sk.getByLabel('Kiek liko skolingi').fill('daug');
  await expect(sk).toContainText('Sumą rašyk skaičiais');
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('2000');
});

test('ne mūsų tema: programa nespėlioja, o parodo įstaigą', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('searchbox').fill('noriu pasidaryt migracijos leidimą gyventi');
  await expect(page.getByRole('status')).toContainText('Tokios situacijos dar neturime');
  await expect(page.getByRole('heading', { name: 'Asmens dokumentai ir leidimai gyventi' })).toBeVisible();
  await expect(page.getByRole('link', { name: '+370 707 67000' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Visos situacijos, kurioms turime planą' })).toBeVisible();
});

test('metų sandūra: išsaugotas planas sausį lieka teisingas (U27)', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-31T23:55:00+02:00'));
  await suBusena(page, { bylos: [
    { situacija: 'mirtis', atsakymai: { kada: 'anksciau', mirties_data: '2026-12-30', rupestis: 'laidotuves' } },
    { situacija: 'antstolis', atsakymai: { kas: 'saskaita', ar_data: '2026-12-28' } },
    { situacija: 'gime', atsakymai: { ar_gime: 'taip', gimimo_data: '2027-01-02', uzregistruotas: 'ne', santuoka: 'taip', kas_tu: 'mama', darbas: 'taip' } },
    ATLEIDO,
  ] });
  const planas = page.locator('.planas');
  await page.goto('/#/byla/t1'); await atverk(page);
  await expect(planas).toContainText('dabar yra bent 468 eurai');
  await page.goto('/#/byla/t3'); await atverk(page);
  const data = await page.locator('.artimiausias strong').innerText();
  await expect(page.locator('.artimiausias')).not.toContainText('Preliminari');
  await page.clock.setFixedTime(new Date('2027-01-02T09:00:00+02:00'));
  await page.reload(); await atverk(page);
  await expect(page.locator('.artimiausias strong')).toHaveText(data);
  await expect(page.locator('.artimiausias')).toContainText('Preliminari data, pasitikrink');
  await page.goto('/#/byla/t1'); await atverk(page);
  await expect(planas).toContainText('yra bent 488 eurai');
  await page.clock.setFixedTime(new Date('2027-01-05T09:00:00+02:00'));
  await page.goto('/#/byla/t0'); await page.reload(); await atverk(page);
  await expect(planas).toContainText('Pašalpa yra 592 eurai');
  await page.goto('/#/byla/t2'); await atverk(page);
  await expect(planas).toContainText('1092 eurai, nes vaikas gimė 2027 metais');
});

for (const [laikas, tekstas] of [['2026-12-28T14:30', 'Dabar dirba iki 15.00.'], ['2026-12-28T16:00', 'Skambink rytoj nuo 9.00.'], ['2026-12-31T14:30', 'Skambink sausio 4 d. nuo 9.00.'], ['2027-01-01T10:00', 'Skambink sausio 4 d. nuo 9.00.']] as const) {
  test(`prie telefono matyti, ar komisija dabar dirba: ${laikas} (U25)`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(`${laikas}:00+02:00`));
    await suBusena(page, { bylos: [{ ...ATLEIDO, atsakymai: { ...ATLEIDO.atsakymai, kada: '2026-11-27', paskutine: '2026-11-28' } }] });
    await page.goto('/#/byla/t0'); await atverk(page);
    await expect(page.locator('#telefonu .darbo-laikas').first()).toContainText(tekstas);
    if (laikas.startsWith('2026-12-28')) await expect(page.locator('.artimiausias')).toContainText('Internetu iki 24.00');
  });
}

test('šaltiniuose matyti, kur teiginys perskaitytas, o plane – kada tikrinta (U32)', async ({ page }) => {
  await suBusena(page, { bylos: [ATLEIDO] });
  await page.goto('/#/saltiniai');
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
  for (const [teiginys, kur] of [['Už triukšmavimą vakare ar naktį žmogui gresia', 'infolex.lt'], ['Prašyme komisijai turi būti', 'temidy.lt']] as const) {
    await expect(page.locator('.visi-saltiniai li').filter({ hasText: teiginys }).first()).toContainText(`neoficialioje svetainėje ${kur}. Nuoroda veda į oficialų šaltinį, bet jo patys neatidarėme`);
  }
  await page.goto('/#/byla/t0');
  await expect(page.locator('.tikrinta')).toContainText('Šio plano taisykles tikrinome 2026 m. gruodžio 28 d. Tai ne teisininko konsultacija.');
});

test('bijant kito tėvo vedama į pagalbos centrą ir teismą (U40)', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-28T10:00:00+02:00'));
  await page.goto('/#/s/islaikymas');
  for (const x of [/pinigų negaunu/, /^Ne$/, /bijau arba jau buvo smurto/, /^Taip$/]) await page.getByRole('button', { name: x }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Pirma saugumas');
  await expect(page.locator('main')).toContainText('skambink 112');
});

test('„Sodros“ išlaikymo išmoka suskaičiuojama iki 185 eurų (U40)', async ({ page }) => {
  await suBusena(page, { bylos: [{ situacija: 'islaikymas', atsakymai: { kas: 'negaunu', priteista: 'taip', antstolis: 'taip', antstolio_data: '2026-11-01' } }] });
  await page.goto('/#/byla/t0');
  await atverk(page);
  await page.locator('#isl-p').fill('300');
  await expect(page.locator('#islaikymas-sk [role=status]')).toContainText('185');
  await page.locator('#isl-m').fill('200');
  await expect(page.locator('#islaikymas-sk [role=status]')).toContainText('100');
});

test('planai perkeliami į kitą įrenginį failu', async ({ page, browser }) => {
  await suBusena(page, { bylos: [ATLEIDO] });
  await page.goto('/#/nustatymai');
  const [f] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Išsaugoti į failą' }).click()]);
  expect(f.suggestedFilename()).toMatch(/^ka-daryti-kai-.*\.json$/);
  const turinys = readFileSync(await f.path());
  const kitas = await (await browser.newContext({ serviceWorkers: 'block' })).newPage();
  await kitas.goto('/#/bylos');
  await kitas.getByRole('link', { name: 'Įkelk juos iš failo' }).click();
  const ikelk = (buffer: Buffer) => kitas.locator('input[type=file]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer });
  await ikelk(Buffer.from('ne tas failas'));
  await expect(kitas.getByRole('status').first()).toContainText('Šis failas netinka');
  await ikelk(turinys);
  await expect(kitas.getByRole('status').first()).toContainText('Įkelta: 1 planas.');
  await ikelk(turinys);
  await expect(kitas.getByRole('status').first()).toContainText('jų nekeitėme');
  await kitas.goto('/#/byla/t0');
  await expect(kitas.locator('.planas h1')).toBeVisible();
  await kitas.context().close();
});
