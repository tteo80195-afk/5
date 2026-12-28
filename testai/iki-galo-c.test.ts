import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { padetis, visiKeliai } from '../src/variklis/medis.ts';

const d = ikelkDuomenis();
/** Aiškios pabaigos: žmogus gavo tai, ko norėjo, arba žino, ar verta tęsti. */
const BAIGTA: Record<string, { gerai: string[]; blogai: string[] }> = {
  islaikymas: { gerai: ['moka', 'sodra_moka', 'sumazinta'], blogai: ['pralaimejau', 'pralaimejau_sodra', 'pralaimejau_antstolis'] },
  skyrybos: { gerai: ['isskyre', 'laimejau'], blogai: ['pralaimejau'] },
  kaimynas: { gerai: ['laimejau', 'nurimo', 'laimejau_triuksmas'], blogai: ['pralaimejau', 'pralaimejau_triuksmas'] },
  mirtis: { gerai: ['pasalpa_laimeta', 'paveldejau', 'atsisakiau', 'teismo_pabaiga'], blogai: ['pralaimejau', 'pralaimejau_komisija'] },
};

describe.each(Object.entries(BAIGTA))('%s: kelias iki galo', (id, { gerai, blogai }) => {
  const s = d.situacijos.find((x) => x.id === id)!;
  const keliai = visiKeliai(s, '2026-12-15').map((a) => padetis(s, a)!);

  it('pasiekiamos ir laimėjimo, ir pralaimėjimo pabaigos', () => {
    const pasiekta = new Set(keliai.map((p) => p.pabaiga.id));
    for (const x of [...gerai, ...blogai]) expect(pasiekta, x).toContain(x);
  });

  it('kur klausimų nebeliko, byla tikrai baigta', () => {
    // Pirmos dienos planai (mirtis namuose) ir policijos dalis, kai gresia smurtas, tyčia be klausimo. Nepraėjus metams nuo santuokos lieka tik palaukti.
    const isimtys = ['namuose', 'ligonineje', 'neaisku', 'pavojus_policija'];
    const akli = keliai.filter((p) => !p.eiga && ![...gerai, ...blogai, ...isimtys].includes(p.pabaiga.id) && !(p.pabaiga.id === 'kartu' && p.atsakymai.metai === 'ne'));
    expect([...new Set(akli.map((p) => `${p.zingsniai.map((z) => `${z.eiga.kai.pabaiga}:${z.atsakas.id}`).join(' > ')} => ${p.pabaiga.id}`))].slice(0, 12)).toEqual([]);
  });
});

it('siūlo per mažą išlaikymą: pirma mediacija, ne teismas', () => {
  const s = d.situacijos.find((x) => x.id === 'islaikymas')!;
  const p = visiKeliai(s, '2026-12-15').map((x) => padetis(s, x)!).filter((x) => x.zingsniai[1]?.eiga.kai.pabaiga?.toString() === 'paskutinis' && x.zingsniai.length === 2 && x.zingsniai[1].atsakas.id !== 'laimejau');
  expect(p.length).toBeGreaterThan(0);
  expect(new Set(p.map((x) => x.pabaiga.id))).toEqual(new Set(['mediacija']));
});
