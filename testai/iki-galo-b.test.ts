import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { padetis, visiKeliai } from '../src/variklis/medis.ts';
import { sudarykPlana } from '../src/variklis/planas.ts';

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

describe('sąskaita ir skrydis: pavojingi keliai', () => {
  const plan = (id: string, a: Record<string, string>) => sudarykPlana(d.situacijos.find((s) => s.id === id)!, a, d, '2026-12-28', '2026-12-28')!;
  const darbai = (p: ReturnType<typeof plan>) => Object.values(p.veiksmai).flat().map((v) => v.id);
  it.each([['atjungs', 'ispejimo_data', 'atjungimas'], ['vanduo', 'ispejimo_data_v', 'vanduo']])('%s: po „ne“ ir tylos atjungimo diena lieka', (beda, nuo, terminas) => {
    const a = { beda, [nuo]: '2026-12-24', parama: 'ne', bustas_v: 'namas' };
    for (const atsakas of ['atsisake', 'tyli']) for (const b of <Record<string, string>[]>[{}, { atsakas2: 'atsisake', atsakas2_data: '2026-12-28' }]) {
      const p = plan('saskaita', { ...a, atsakas, atsakas_data: '2026-12-27', ...b });
      expect(p.terminai.map((t) => t.aprasas.id)).toContain(terminas);
      expect(darbai(p)).toContain('neatjungti');
    }
  });
  it('elektra jau atjungta: jokio antro rašto, prašoma įjungti', () => {
    for (const atsakas of ['atsisake', 'tyli']) {
      const p = plan('saskaita', { beda: 'atjunge', parama_a: 'ne', atsakas, atsakas_data: '2026-12-27' });
      expect(p.pabaigosId).toBe('socialine');
      expect(darbai(p)).toContain('so-ijungti');
    }
    expect(plan('saskaita', { beda: 'atjunge', parama_a: 'ne', atsakas: 'laimejau', atsakas_data: '2026-12-27' }).antraste).toContain('įjungimo dieną');
  });
  it('vėlavęs ar neįleistas keleivis klausimo apie 2 savaites negauna ir kompensacijos nepraranda', () => {
    for (const kas of ['velavo', 'neileido']) expect(plan('skrydis', { kas, kryptis: 'is_es', atstumas: 'trumpas' }).pabaigosId).toBe('kompensacija');
  });
  it('ne ES skrydis: apie kortelės mokėjimą klausiama jau pirmame plane', () => {
    expect(darbai(plan('skrydis', { kas: 'atsauke', pranese: 'velai', kryptis: 'kitur' }))).toContain('bankas-kortele');
  });
});
