import { expect, test } from '@playwright/test';
import { ATLEIDO, suBusena } from './pagalba.ts';

test.use({ serviceWorkers: 'block' });
test.beforeEach(({ page }) => page.clock.setFixedTime(new Date('2026-12-28T10:00:00+02:00')));

test('U49: nebaigti klausimai tęsiami iš pradžios nuo ten, kur sustota', async ({ page, context }) => {
  await suBusena(page);
  await page.goto('/#/');
  await expect(page.locator('.testi')).toHaveCount(0);
  await page.goto('/#/s/atleido');
  await expect(page.locator('.atsakymai button[aria-pressed]')).toHaveCount(0);
  await page.locator('.atsakymai button').first().click();
  await page.getByRole('button', { name: 'Vakar' }).click();
  const trecias = page.getByRole('heading', { level: 1 });
  await expect(page).toHaveURL(/#\/s\/atleido\/2\//);
  const klausimas = await trecias.innerText();
  await page.close();
  const nauja = await context.newPage();
  await nauja.goto('/#/');
  await nauja.getByRole('link', { name: /Tęsti: .* \(2 iš \d\)/ }).click();
  await expect(nauja.getByRole('heading', { level: 1 })).toHaveText(klausimas);
  await nauja.locator('.kelrodis a').click();
  await expect(nauja.locator('#data')).not.toHaveValue('');
  await nauja.locator('.kelrodis a').click();
  await expect(nauja.locator('.atsakymai button[aria-pressed=true]')).toHaveCount(1);
  await nauja.goto('/#/');
  await nauja.getByRole('button', { name: /Pradėti iš naujo/ }).click();
  await expect(nauja.locator('.atsakymai button').first()).toBeVisible();
  await expect(nauja.locator('.atsakymai button[aria-pressed]')).toHaveCount(0);
  await nauja.goto('/#/');
  await expect(nauja.locator('.testi')).toHaveCount(0);
});

test('U51: atleidimo planas telpa į 4 lapus, be „Keisti“, mygtukų ir tuščių laukelių', async ({ page }) => {
  await suBusena(page, { bylos: [ATLEIDO, { ...ATLEIDO, atsakymai: { ...ATLEIDO.atsakymai, kaip: 'valia', apsauga: 'vaikas3' } }] });
  const { PDFDocument } = await import('pdf-lib');
  for (const t of ['t0', 't1']) {
    await page.goto(`/#/byla/${t}`);
    await page.locator('.planas h1').waitFor();
    expect((await PDFDocument.load(await page.pdf({ format: 'A4', preferCSSPageSize: true }))).getPageCount()).toBeLessThanOrEqual(4);
  }
  await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.planas button:visible, .planas .mygtukas:visible, .planas input:not([type=checkbox]):visible')).toHaveCount(0);
  await expect(page.locator('.planas').getByText('Keisti').filter({ visible: true })).toHaveCount(0);
  await expect(page.getByText('Šaltiniai: programoje.')).toBeVisible();
  await expect(page.locator('#saltiniai')).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await expect(page.getByText('Šaltiniai: programoje.')).toBeHidden();
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  await page.locator('#saltiniai summary').first().click();
  await page.getByLabel('Spausdinti ir šaltinių sąrašą').check();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#saltiniai li').first()).toBeVisible();
  await expect(page.getByText('Šaltiniai: programoje.')).toHaveCount(0);
});

test('U52: patikra tik išėjus iš lauko, atsisiųsti netrukdo', async ({ page }) => {
  await suBusena(page, { bylos: [ATLEIDO] });
  const konsole: string[] = [];
  page.on('console', (m) => konsole.push(m.text()));
  await page.goto('/#/byla/t0/dok/dgk-prasymas');
  const s = page.locator('#l-saskaita'), pastaba = page.locator('#l-saskaita-t');
  await s.fill('LT13 1000 0111 0100 1000');
  await expect(pastaba).toHaveCount(0);
  await s.blur();
  await expect(pastaba).toContainText('Patikrink sąskaitos numerį');
  await expect(page.locator('.dok-puse [role=status]').first()).toContainText('Dar kartą pažiūrėk');
  await s.fill('LT12 1000 0111 0100 1000');
  await s.blur();
  await expect(pastaba).toHaveCount(0);
  await page.locator('#l-asmens_kodas').fill('33309240065');
  await page.locator('#l-asmens_kodas').blur();
  await expect(page.locator('#l-asmens_kodas-t')).toContainText('asmens kodą');
  const [failas] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Atsisiųsti PDF' }).click()]);
  expect(failas.suggestedFilename()).toBe('dgk-prasymas.pdf');
  await page.locator('#l-asmens_kodas').fill('');
  await page.locator('#l-asmens_kodas').blur();
  await expect(page.locator('.patikrink')).toHaveCount(0);
  expect(konsole.join()).not.toMatch(/LT1|3330924/);
});
