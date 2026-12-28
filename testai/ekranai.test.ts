import { readFileSync } from 'node:fs';
import { decodePDFRawStream, PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { datosKlaida, perkelti, type ParuostasDokumentas } from '../src/variklis/dokumentas.ts';
import { visiKeliai } from '../src/variklis/medis.ts';
import { kaipPdf } from '../src/variklis/pdf.ts';
import { dokumentoPlanas, pirmiDarbai, sudarykPlana, type Planas } from '../src/variklis/planas.ts';
import { verta } from '../src/variklis/terminai.ts';
import type { Atsakymai } from '../src/variklis/tipai.ts';

const duomenys = ikelkDuomenis(), DABAR = '2026-12-28';
const plan = (id: string, a: Atsakymai) => sudarykPlana(duomenys.situacijos.find((s) => s.id === id)!, a, duomenys, DABAR, DABAR)!;
const perk = (p: Planas, dokId: string, irasyta: Record<string, Record<string, string>>) => {
  const e = dokumentoPlanas(p, dokId)!;
  return perkelti(e.dokumentai.find((d) => d.id === dokId)!, [...p.dokumentai, ...p.ankstesni], irasyta, e.padetis);
};
const darbai = (p: Planas) => pirmiDarbai(p, []).map((id) => Object.values(p.veiksmai).flat().find((v) => v.id === id)!);

describe('antrame rašte nieko nereikia rašyti iš naujo', () => {
  const SKRYDIS = { kas: 'atsauke', kryptis: 'is_es', atstumas: 'vidutinis', pranese: 'velai' };
  it('skrydis: linija, numeris, maršrutas, keleiviai, suma ir rašymo diena', () => {
    const r = perk(plan('skrydis', { ...SKRYDIS, atsakas: 'tyli', atsakas_data: '2026-10-20' }), 'skundas-ltsa', { reikalavimas: { oro_linija: 'AB „Linija“', skrydis: 'XX 1', marsrutas: 'Vilnius, Roma', data: '2026-10-10', keleiviai: 'Vardenis', kompensacija: '400', bilietas: '120,50' } });
    expect(r).toMatchObject({ oro_linija: 'AB „Linija“', skrydis: 'XX 1', marsrutas: 'Vilnius, Roma', data: '2026-10-10', keleiviai: 'Vardenis', suma: '520,5', pirmas_rastas: '2026-10-20' });
  });
  it('gavus atsisakymą diena yra atsakymo, todėl rašymo diena paliekama tuščia', () => {
    expect(perk(plan('skrydis', { ...SKRYDIS, atsakas: 'atsisake', atsakas_data: '2026-12-20' }), 'skundas-ltsa', {}).pirmas_rastas).toBeUndefined();
  });
  it('skola ir depozitas', () => {
    const s = perk(plan('skola', { irodymas: 'pavedimas', diena: 'praejo', rasei: 'ne', atsakas: 'atsisake', atsakas_data: '2026-12-10' }), 'duomenys-teismui', { reikalavimas: { skolininkas: 'Vardenis', kada: '2026-01-05', iki: '2026-12-20' } });
    expect(s).toMatchObject({ skolininkas: 'Vardenis', kada: '2026-01-05' });
    expect(s.iki).toBeUndefined();
    const d = perk(plan('depozitas', { issikraustei: 'taip', nuomotojas: 'zmogus', priezastis: 'zala', rasei: 'ne', atsakas: 'tyli', atsakas_data: '2026-12-10' }), 'duomenys-teismui', { reikalavimas: { iskelei: '2026-11-30' } });
    expect(d).toMatchObject({ iskelei: '2026-11-30', reikalavau: '2026-12-10' });
  });
});

describe('pirmi trys darbai', () => {
  it('raštas, kurio prašo antraštė, matomas iškart', () => {
    for (const [id, a, dok] of [
      ['nesumokejo', { padetis: 'dirbu', kiek: 'maziau2', diena: '2026-12-10', prasei: 'ne' }, 'reikalavimas'],
      ['bauda', { kas: 'valstybe', ka_gavai: 'protokolas', kaip_gavai: 'iteike', protokolo_data: '2026-12-20', kodel_protokolas: 'klaida' }, 'paaiskinimas'],
    ] as const) expect(darbai(plan(id, a)).map((v) => v.dokumentas), id).toContain(dok);
  });
  it('kiekvienoje situacijoje daugiausia trys, be pasikartojimų, o pavojaus plane pirmas lieka pirmas', () => {
    for (const s of duomenys.situacijos) for (const a of visiKeliai(s, '2026-12-10')) {
      const p = plan(s.id, a), v = pirmiDarbai(p, []);
      expect(new Set(v).size).toBe(v.length);
      expect(v.length).toBeLessThanOrEqual(3);
      if (p.pavojus && !p.padetis.zingsniai.length) expect(v[0]).toBe(p.pirmas ?? [...p.veiksmai.dabar, ...p.veiksmai.siandien][0]!.id);
    }
  });
});

describe('U44: geltona žyma tik ten, kur yra ką tikrinti', () => {
  it('skaičiai, terminai ir teisės – taip; patarimai – ne', () => {
    for (const t of ['Pateik per 1 mėnesį.', 'Kuo greičiau (tikslaus termino nepatikrinome).', 'Tau priklauso kompensacija.']) expect(verta(t), t).toBe(true);
    for (const t of ['Išsiųsk skolininkui raštą.', 'Skambink 112.', 'Paskambink oro linijai.']) expect(verta(t), t).toBe(false);
  });
});

describe('datos, kurios negali būti tiesa', () => {
  const l = (etikete: string) => ({ id: 'x', tipas: 'data' as const, etikete });
  it('laukimo diena praeityje ir įvykis ateityje', () => {
    expect(datosKlaida(l('Iki kurios dienos lauksi'), '2026-12-05', DABAR)).toBeTruthy();
    expect(datosKlaida(l('Kada gavai atsakymą'), '2027-01-05', DABAR)).toBeTruthy();
    for (const [e, d] of [['Iki kurios dienos lauksi', '2026-12-28'], ['Iki kada dirbai', '2026-12-05'], ['Kada vaikas turėtų gimti', '2027-03-01'], ['Kada išsikraustysi', '2027-03-01'], ['Paskutinė darbo diena', '2027-01-05']] as const) expect(datosKlaida(l(e), d, DABAR), e).toBeUndefined();
  });
  it('visų raštų datų klausimai: šiandiena tinka visur', () => {
    for (const s of duomenys.situacijos) for (const d of s.dokumentai) for (const x of d.laukai) expect(datosKlaida(x, DABAR, DABAR), `${s.id}/${d.id}/${x.id}`).toBeUndefined();
  });
});

describe('PDF: parašas nelieka vienas paskutiniame lape', () => {
  const s = (v: string) => readFileSync(new URL(`../public/sriftai/dokumentas-${v}.ttf`, import.meta.url));
  it('bet kokio ilgio raštas', async () => {
    const paprastas = s('Regular'), storas = s('Bold');
    const p = (n: number, priedai: string[]): ParuostasDokumentas => ({ siuntejas: ['Vardenis'], gavejas: ['Kam'], antraste: 'A', paantraste: 'B', data: 'C', turinys: Array.from({ length: n }, () => ({ tipas: 'pastraipa' as const, tekstas: 'Žodis' })), priedai, parasas: 'Vardenis' });
    // Kai atsiranda antras lapas, jame turi būti daugiau nei viena eilutė: tikriname pagal teksto komandų skaičių.
    for (const priedai of [[], ['Pirmas', 'Antras']]) for (let n = 18; n <= 26; n += 1) {
      const pdf = await PDFDocument.load(await kaipPdf(p(n, priedai), { paprastas, storas }));
      if (pdf.getPageCount() < 2) continue;
      const c = pdf.context.lookup(pdf.getPages().at(-1)!.node.get(PDFName.of('Contents')));
      const srautai = c instanceof PDFRawStream ? [c] : (c as unknown as { asArray(): unknown[] }).asArray().map((r) => pdf.context.lookup(r as never) as unknown as PDFRawStream);
      const eiluciu = srautai.map((x) => new TextDecoder('latin1').decode(decodePDFRawStream(x).decode())).join('').split('Tj').length - 1;
      expect(eiluciu, `${n} pastraipų, ${priedai.length} priedai`).toBeGreaterThan(1);
    }
  });
});
