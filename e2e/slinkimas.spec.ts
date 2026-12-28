import { expect, test, type Locator } from '@playwright/test';
import { suBusena } from './pagalba.ts';

test.use({ serviceWorkers: 'block' });
test.beforeEach(({ page }) => page.clock.setFixedTime(new Date('2026-12-28T10:00:00+02:00')));

const BYLA = { situacija: 'nesumokejo', atsakymai: { padetis: 'dirbu', kiek: 'maziau2', diena: '2026-12-10', prasei: 'ne' } };
/** Visas elementas lange, ne tik jo kraštas. */
const matomas = async (x: Locator) => expect(x).toBeInViewport({ ratio: 1 });

for (const [plotis, aukstis] of [[390, 844], [320, 640]] as const) for (const judesys of ['reduce', 'no-preference'] as const) {
  test(`${plotis}x${aukstis}, judesys ${judesys}: po atsakymo matyti datos klausimas, po datos – nauja antraštė`, async ({ page }, { project }) => {
    test.skip(project.name !== 'telefonas', 'dydis nurodytas pačiame teste');
    await page.setViewportSize({ width: plotis, height: aukstis });
    await page.emulateMedia({ reducedMotion: judesys });
    await suBusena(page, { bylos: [BYLA] });
    await page.goto('/#/byla/t0/atsakas');
    const h1 = page.getByRole('heading', { level: 1 }), pries = await h1.innerText();
    const skiltis = page.locator('#atsakas');
    await skiltis.getByRole('button', { name: /Atsisakė mokėti/ }).click();
    const klausimas = skiltis.getByRole('heading', { name: 'Kurią dieną atsisakė?' });
    await expect(klausimas).toBeFocused();
    await matomas(klausimas);
    for (const x of ['Šiandien', 'Vakar', 'Toliau']) await matomas(skiltis.getByRole('button', { name: x, exact: true }));
    await matomas(skiltis.getByLabel('Arba pasirink dieną'));
    await skiltis.getByRole('button', { name: 'Vakar' }).click();
    await expect(h1).not.toHaveText(pries);
    await expect(h1).toBeFocused();
    await matomas(h1);
  });
}
