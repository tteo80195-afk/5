import type { Page } from '@playwright/test';

/** Pildo saugyklą prieš atidarant puslapį: tas pats formatas, kurį rašo programa. */
export async function suBusena(page: Page, b: { bylos?: object[]; nustatymai?: object } = {}) {
  const bylos = (b.bylos ?? []).map((x, i) => ({ id: `t${i}`, sukurta: '2026-12-28', atlikta: [], dokumentai: {}, priminimai: [], ...x }));
  await page.addInitScript((x) => { if (!localStorage.getItem('ka-daryti-kai:1')) localStorage.setItem('ka-daryti-kai:1', x); },
    JSON.stringify({ bylos, juodrasciai: {}, siuntejas: {}, nustatymai: { tema: 'sviesi', tekstas: 'iprastas', ...b.nustatymai } }));
}
export const ATLEIDO = { situacija: 'atleido', atsakymai: { kaip: 'kalte', kada: '2026-12-21', pradzia_darbo: '2021-03-01', apsauga: 'ne', paskutine: '2026-12-30', tikslas: 'gincyti' } };
export const MIRTIS = { situacija: 'mirtis', atsakymai: { kada: 'anksciau', mirties_data: '2026-12-22', rupestis: 'palikimas', skolos: 'nezinau' } };
export const ANTSTOLIS = { situacija: 'antstolis', atsakymai: { kas: 'saskaita', ar_data: 'nezinau' } };
export const AVARIJA = { situacija: 'eismo-ivykis', atsakymai: { kada: 'vietoje', suzeisti: 'taip' } };

/** Plano dalys suskleistos (U24): testams, kurie žiūri jų turinį, atveriame visas. */
export const atverk = async (page: Page) => {
  await page.locator('.planas h1').waitFor();
  await page.evaluate(() => document.querySelectorAll('.planas details').forEach((d) => { (d as HTMLDetailsElement).open = true; }));
};
