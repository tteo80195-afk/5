import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Dokumentas, Teiginys } from '../src/variklis/tipai.ts';
import { icsKalendorius } from '../src/variklis/ics.ts';
import { aktoNuoroda, kaipTekstas, suma, trukstami, uzpildyk } from '../src/variklis/dokumentas.ts';
import { kaipPdf } from '../src/variklis/pdf.ts';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { kaipDocx } from '../src/variklis/docx.ts';

const teig = (id: string, busena: Teiginys['busena']): Teiginys =>
  ({ id, busena, teiginys: 'x', aktas: 'Darbo kodeksas', straipsnis: '146 str.', nuoroda: 'https://e-seimas.lrs.lt', data: '2026-12-28' });
const teiginiai = { geras: teig('geras', 'is_istraukos'), blogas: teig('blogas', 'nepatikrinta') };
const dok: Dokumentas = {
  id: 'd', pavadinimas: 'p', paaiskinimas: 'p',
  laukai: [{ id: 'kam', etikete: 'Kam' }, { id: 'kiek', etikete: 'Kiek', tipas: 'suma' }, { id: 'kada', etikete: 'Kada', tipas: 'data' }, { id: 'papildomai', etikete: 'P', tipas: 'ilgas', neprivalomas: true }],
  gavejas: ['{{kam}}'], antraste: 'PRETENZIJA', paantraste: 'DĖL NESUMOKĖTŲ PINIGŲ',
  pastraipos: ['Prašau sumokėti {{kiek}} už darbą, atliktą iki {{kada}} {{str:geras}}.', 'Kitas sakinys {{str:blogas}}.', { jei: 'papildomai', tekstas: '{{papildomai}}' }, { kai: { atsakymas: ['taip'] }, tekstas: 'Tik jei taip.' }, { sarasas: ['Ąžuolų šešėlis', 'Žąsų ūkis'] }],
  priedai: ['Sutarties kopija'], kaip_pateikti: ['x'],
};
const pildyk = (r: Record<string, string>, a = {}) => uzpildyk(dok, r, a, 'x', teiginiai, '2026-12-28');

describe('dokumento šablonas', () => {
  it('įrašo reikšmes, datą ir sumą lietuviškai', () => {
    const t = kaipTekstas(pildyk({ vardas: 'Vardenė Žąsytė', adresas: 'A', kam: 'UAB „Ėjimas“', kiek: '1234,5', kada: '2026-11-30' }, { atsakymas: 'taip' }));
    expect(t).toContain('1\u00a0234,50\u00a0Eur');
    expect(t).toContain('2026 m. lapkričio 30 d. (Darbo kodekso 146 straipsnis).');
    expect(t).toContain('Tik jei taip.');
  });
  it('nepatikrintas straipsnis į dokumentą nepatenka, tuščias laukas lieka brūkšniu', () => {
    const t = kaipTekstas(pildyk({}));
    expect(t).toContain('Kitas sakinys.');
    expect(t).toContain('____');
    expect(t).not.toContain('Tik jei taip');
    expect(t).not.toMatch(/undefined|\{\{/);
    expect(trukstami(dok, {}).map((l) => l.id)).toEqual(['vardas', 'adresas', 'kam', 'kiek', 'kada']);
  });
  it('sakinio gale nelieka dviejų taškų, daugtaškis nepaliečiamas', () => {
    const d2 = { ...dok, pastraipos: ['Mokėjau {{kada}}.', 'Kas nutiko: {{kam}}.', 'Laukiu...'] };
    const t = kaipTekstas(uzpildyk(d2, { kada: '2026-12-01', kam: 'Nesumokėjo!' }, {}, 'x', teiginiai, '2026-12-28'));
    expect(t).toContain('Mokėjau 2026 m. gruodžio 1 d.\n');
    expect(t).toContain('Kas nutiko: Nesumokėjo!\n');
    expect(t).toContain('Laukiu...');
  });
  it('sumos', () => {
    expect(['850', '850 Eur', '1 200,40 €', '0'].map(suma)).toEqual(['850,00\u00a0Eur', '850,00\u00a0Eur', '1\u00a0200,40\u00a0Eur', '0,00\u00a0Eur']);
    expect(suma('apie šimtą')).toBe('apie šimtą');
  });
});

describe('straipsnio nuoroda žodžiais', () => {
  it.each([
    ['Civilinis kodeksas', '6.364(1) str.', 'Civilinio kodekso 6.364(1) straipsnis'],
    ['Civilinis kodeksas', '6.263 str.; 6.246–6.249 str.', 'Civilinio kodekso 6.263 straipsnis ir 6.246–6.249 straipsniai'],
    ['Civilinio proceso kodeksas', '512 str.', 'Civilinio proceso kodekso 512 straipsnis'],
    ['Administracinių nusižengimų kodeksas (ANK)', '488 str. 1 d.', 'Administracinių nusižengimų kodekso 488 straipsnio 1 dalis'],
    ['Darbo kodeksas', '218 str. 2 ir 4 d.', 'Darbo kodekso 218 straipsnio 2 ir 4 dalys'],
    ['Mokėjimų įstatymas', null, 'Mokėjimų įstatymas'],
  ])('%s, %s', (a, s, t) => expect(aktoNuoroda(a!, s)).toBe(t));
  it('visuose raštuose nuorodos išrašytos žodžiais', () => {
    const d = ikelkDuomenis();
    const ids = new Set([...JSON.stringify(d.situacijos).matchAll(/\{\{str:([a-z0-9-]+)\}\}/g)].map((m) => m[1]!));
    expect(ids.size).toBeGreaterThan(30);
    for (const id of ids) { const x = d.teiginiai[id]!; expect([id, aktoNuoroda(x.aktas!, x.straipsnis)]).toEqual([id, expect.not.stringMatching(/ str\.|\(ANK\)|Civilinis/)]); }
  });
});

describe('eksportas', () => {
  const ilgas = pildyk({ vardas: 'Žygimantė Šiaučiūnaitė-Ąžuolienė', adresas: 'Ūkmergės g. 1, Vilnius', kam: 'UAB „Čiurlenimas“ 😀', kiek: '850', kada: '2026-11-30', papildomai: 'Įvykis aprašytas išsamiai. '.repeat(260) + 'x'.repeat(300) });
  const sriftai = { paprastas: readFileSync('public/sriftai/dokumentas-Regular.ttf'), storas: readFileSync('public/sriftai/dokumentas-Bold.ttf') };
  const dir = mkdtempSync(join(tmpdir(), 'kdk-'));
  it('PDF: lenkiškos ir kirilicos raidės varduose nedingsta', async () => {
    const f = join(dir, 'v.pdf');
    writeFileSync(f, await kaipPdf(pildyk({ vardas: 'Łukasz Wiśniewski-Żółć', adresas: 'Сергей Щукин, Їжак', kam: 'X' }), sriftai));
    const t = execFileSync('pdftotext', ['-layout', f, '-']).toString();
    expect(t).toContain('Łukasz Wiśniewski-Żółć');
    expect(t).toContain('Сергей Щукин, Їжак');
  });
  it('PDF: keli puslapiai, lietuviškos raidės išgaunamos kaip tekstas', async () => {
    const f = join(dir, 'a.pdf');
    writeFileSync(f, await kaipPdf(ilgas, sriftai));
    const t = execFileSync('pdftotext', ['-layout', f, '-']).toString();
    expect(t).toContain('Žygimantė Šiaučiūnaitė-Ąžuolienė');
    expect(t).toContain('DĖL NESUMOKĖTŲ PINIGŲ');
    expect(t).toContain('Žąsų ūkis');
    expect(t.split('\f').length).toBeGreaterThan(2);
  });
  it('DOCX: tikras Word failas su tuo pačiu tekstu', async () => {
    const f = join(dir, 'a.docx');
    writeFileSync(f, Buffer.from(await (await kaipDocx(ilgas)).arrayBuffer()));
    const xml = execFileSync('unzip', ['-p', f, 'word/document.xml'], { maxBuffer: 1e7 }).toString();
    expect(xml).toContain('Žygimantė Šiaučiūnaitė-Ąžuolienė');
    expect(xml).toContain('DĖL NESUMOKĖTŲ PINIGŲ');
  });
});

describe('.ics', () => {
  const t = icsKalendorius([{ uid: 'a', data: '2026-12-31', pavadinimas: 'Prašymas, kurį reikia pateikti; svarbu – ąčęėįšųūž ąčęėįšųūž ąčęėįšųūž', aprasymas: 'Pirma\nAntra', priminti: [7, 1, 0] }], new Date('2026-12-28T10:00:00Z'));
  it('eilutės iki 75 baitų, CRLF, sulenktas tekstas atsistato', () => {
    for (const e of t.split('\r\n')) expect(Buffer.byteLength(e)).toBeLessThanOrEqual(75);
    expect(t.replace(/\r\n /g, '')).toContain('SUMMARY:Prašymas\\, kurį reikia pateikti\\; svarbu – ąčęėįšųūž ąčęėįšųūž ąčęėįšųūž\r\n');
    expect(t.replace(/\r\n/g, '')).not.toContain('\n');
  });
  it('visos dienos įvykis, pabaiga kitą dieną, trys priminimai 9 val.', () => {
    expect(t).toContain('DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101');
    expect(t.match(/TRIGGER:.*/g)!.map((x) => x.trim())).toEqual(['TRIGGER:-P6DT15H', 'TRIGGER:-PT15H', 'TRIGGER:PT9H']);
  });
});
