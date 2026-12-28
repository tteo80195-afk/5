import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { padetis, visiKeliai } from '../src/variklis/medis.ts';

const d = ikelkDuomenis();
/** Etapai, po kurių tikrai nebėra ko klausti: byla baigta arba liko tik teisininkas. */
const PABAIGA = /^(laimejau|pralaimejau|bankas_ne$|administratorius_ne$|grazino$|sutarta$|tyla$|kreditas_ginca$)/;

describe.each(['pardavejas', 'depozitas', 'saskaita', 'skrydis', 'sukciai'].map((id) => [id, d.situacijos.find((s) => s.id === id)!] as const))('%s: kelias iki galo', (_, s) => {
  const planai = visiKeliai(s, '2026-12-01').map((a) => [a, padetis(s, a)!] as const);
  it('kelias be kito klausimo baigiasi tikra pabaiga, ne aklaviete', () => {
    const akli = planai.filter(([, p]) => !p.eiga && !PABAIGA.test(p.pabaiga.id)).map(([a, p]) => `${p.pabaiga.id} ${p.zingsniai.map((z) => z.atsakas.id).join(' ')} ${JSON.stringify(a)}`);
    expect(akli.slice(0, 5)).toEqual([]);
  });
  it('yra ir „laimėjau“, ir „pralaimėjau“', () => {
    const id = new Set(planai.map(([, p]) => p.pabaiga.id));
    expect([...id]).toEqual(expect.arrayContaining(['laimejau', 'pralaimejau']));
  });
});
