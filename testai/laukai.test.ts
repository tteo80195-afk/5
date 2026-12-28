import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import type { ParuostasDokumentas } from '../src/variklis/dokumentas.ts';
import { kaipDocx } from '../src/variklis/docx.ts';
import { arAsmensKodas, arGimimoData, arIban, arPastas, arTelefonas, laukoPastaba } from '../src/variklis/laukai.ts';
import { kaipPdf } from '../src/variklis/pdf.ts';

const tinka = (f: (r: string) => boolean, taip: string[], ne: string[]) => {
  for (const r of taip) expect(f(r), r).toBe(true);
  for (const r of ne) expect(f(r), r).toBe(false);
};

describe('U52: laukų patikra', () => {
  it('sąskaita: kontrolė mod 97, tarpai leidžiami, užsienio sąskaita irgi', () => tinka(arIban,
    ['LT12 1000 0111 0100 1000', 'lt121000011101001000', 'LT12-1000-0111-0100-1000', 'DE89 3704 0044 0532 0130 00', 'GB29 NWBK 6016 1331 9268 19'],
    ['LT13 1000 0111 0100 1000', 'LT12 1000 0111 0100 0100', 'LT12 1000 0111 0100 100', '1000 0111 0100 1000', 'Vardenis Pavardenis', 'DE88 3704 0044 0532 0130 00']));
  it('asmens kodas: kontrolinis skaitmuo ir data', () => tinka(arAsmensKodas,
    ['33309240064', '333 0924 0064'],
    ['33309240065', '33313240064', '73309240064', '3330924006', 'Vardenis']));
  it('asmens kodas: iš dešimties galimų paskutinių skaitmenų tinka lygiai vienas', () => {
    for (const p of ['3330924006', '4900131123', '6010203045', '5121212999', '4551111000']) expect(Array.from({ length: 10 }, (_, i) => p + i).filter(arAsmensKodas), p).toHaveLength(1);
  });
  it('gimimo data vietoj kodo', () => tinka(arGimimoData, ['1990-01-31', '1990.01.31', '1990 01 31', '1990 m. sausio 31 d.'], ['1990-02-31', '1990', '31 d.']));
  it('telefonas ir el. paštas', () => {
    tinka(arTelefonas, ['+370 600 00000', '8 600 00000', '0 600 00000', '00370 600 00000', '+370 (5) 250-0883', '+48 22 123 45 67'], ['+370 600 0000', '600 00000', '+370 600 000000', 'Vardenis']);
    tinka(arPastas, ['vardas@pastas.lt', 'v.p@a.b.lt '], ['vardas@pastas', 'vardaspastas.lt', 'a b@pastas.lt', 'a@b@c.lt', 'a@b.']);
  });
  it('tuščias laukas nebaramas, o pastaba pasako, ko trūksta, bet reikšmės nekartoja', () => {
    const log = vi.spyOn(console, 'log');
    for (const id of ['saskaita', 'asmens_kodas', 'vairuotojo_kodas', 'darbdavio_kodas', 'pastas', 'telefonas', 'padejejo_tel', 'nuomotojo_telefonas']) {
      for (const t of ['', '   ', undefined]) expect(laukoPastaba({ id }, t), id).toBeUndefined();
      expect(laukoPastaba({ id }, 'Vardenis'), id).toMatch(/^Patikrink/);
      expect(laukoPastaba({ id }, 'Vardenis'), id).not.toContain('Vardenis');
    }
    expect(laukoPastaba({ id: 'saskaita' }, 'LT12')).toBe('Patikrink: sąskaitos numeryje turi būti LT ir 18 skaitmenų.');
    expect(laukoPastaba({ id: 'saskaita' }, 'LT13 1000 0111 0100 1000')).toContain('bent vienas skaitmuo');
    expect(laukoPastaba({ id: 'vairuotojo_kodas' }, '1990-01-01')).toBeUndefined();
    expect(laukoPastaba({ id: 'darbdavio_kodas' }, '123 456 789')).toBeUndefined();
    expect(laukoPastaba({ id: 'vardas' }, '123')).toBeUndefined();
    expect(log).not.toHaveBeenCalled();
    log.mockRestore();
  });
  it('kiekvienas raštų sąskaitos, kodo, pašto ir telefono laukas turi patikrą', () => {
    for (const s of ikelkDuomenis().situacijos) for (const d of s.dokumentai) for (const l of d.laukai)
      if (/sąskaitos numer|sąskaita pinigams|banko sąskaita|asmens kodas|įmonės kodas|telefonas|el\. paštas/i.test(l.etikete)) expect(laukoPastaba(l, 'Vardenis'), `${s.id}/${d.id}/${l.id}`).toBeTruthy();
  });
});

describe('U52: „1 iš 4“ kelių lapų dokumente', () => {
  const p = (n: number): ParuostasDokumentas => ({ siuntejas: ['Vardenis'], gavejas: ['Kam'], antraste: 'A', paantraste: 'B', data: 'C', turinys: Array.from({ length: n }, () => ({ tipas: 'pastraipa' as const, tekstas: 'Žodis' })), priedai: [], parasas: 'Vardenis' });
  const dir = mkdtempSync(join(tmpdir(), 'kdk-l-'));
  const s = { paprastas: readFileSync('public/sriftai/dokumentas-Regular.ttf'), storas: readFileSync('public/sriftai/dokumentas-Bold.ttf') };
  const lapai = async (n: number) => {
    const f = join(dir, `${n}.pdf`);
    writeFileSync(f, await kaipPdf(p(n), s));
    return execFileSync('pdftotext', ['-layout', f, '-']).toString().split('\f').filter((x) => x.trim());
  };
  it('PDF', async () => {
    const l = await lapai(60);
    expect(l.length).toBeGreaterThan(1);
    l.forEach((x, i) => expect(x.trimEnd().endsWith(`${i + 1} iš ${l.length}`)).toBe(true));
    expect((await lapai(2)).join()).not.toMatch(/\d iš \d/);
  });
  it('Word: poraštėje puslapis ir puslapių skaičius', async () => {
    const f = join(dir, 'a.docx');
    writeFileSync(f, Buffer.from(await (await kaipDocx(p(60))).arrayBuffer()));
    const xml = execFileSync('unzip', ['-p', f, 'word/footer1.xml']).toString();
    expect(xml).toMatch(/PAGE.* iš .*NUMPAGES/s);
  });
});
