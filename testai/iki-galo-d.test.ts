import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { padetis, visiKeliai } from '../src/variklis/medis.ts';
import { sudarykPlana } from '../src/variklis/planas.ts';
import { kaipTekstas, uzpildyk } from '../src/variklis/dokumentas.ts';
import type { Atsakymai } from '../src/variklis/tipai.ts';

const d = ikelkDuomenis();
const DABAR = '2026-12-28';
const s = (id: string) => d.situacijos.find((x) => x.id === id)!;
const plan = (id: string, a: Atsakymai) => sudarykPlana(s(id), a, d, DABAR)!;
const rastas = (id: string, a: Atsakymai, dok: string, r: Record<string, string> = {}) => {
  const p = plan(id, a);
  return kaipTekstas(uzpildyk(p.dokumentai.find((x) => x.id === dok)!, r, p.atsakymai, p.pabaigosId, d.teiginiai, DABAR));
};

/** Pabaigos, po kurių klausti nebėra ko: byla baigta arba liko tik ją užbaigti. Įvykio vietoje planas liepia atsakyti iš naujo grįžus namo. */
const GALAS: Record<string, string[]> = {
  'eismo-ivykis': ['laimejau', 'laimejau_biuras', 'pralaimejau', 'apmoketa', 'kalt_pralaimejau', 'suzeisti', 'kviesk', 'deklaracija'],
  bauda: ['panaikinta', 'privati_laimejau', 'privati_susitarta', 'moku', 'pralaimejau'],
  antstolis: ['baigta', 'laimetas', 'pralaimejau', 'pralaimejau_nutartis'],
  skola: ['laimejau', 'pralaimejau'],
  dokumentai: ['gavau', 'pralaimejau'],
};

describe.each(Object.entries(GALAS))('%s: kelias iki galo', (id, galas) => {
  const keliai = visiKeliai(s(id), '2026-12-15');
  it('visur, kur byla nebaigta, yra tolesnis klausimas', () => {
    const akli = new Set(keliai.map((a) => padetis(s(id), a)!).filter((p) => !p.eiga && !galas.includes(p.pabaiga.id)).map((p) => `${p.pabaiga.id}: ${p.zingsniai.map((z) => z.atsakas.id).join('>')}`));
    expect([...akli]).toEqual([]);
  });
  it('iš kiekvienos pradinės pabaigos galima baigti bylą', () => {
    const pasiekia = new Map<string, Set<string>>();
    for (const a of keliai) {
      const p = padetis(s(id), a)!;
      const pradzia = padetis(s(id), Object.fromEntries(Object.entries(a).filter(([k]) => !k.startsWith('atsakas'))))!.pabaiga.id;
      pasiekia.set(pradzia, (pasiekia.get(pradzia) ?? new Set()).add(p.pabaiga.id));
    }
    for (const [pradzia, x] of pasiekia) expect(galas.some((g) => x.has(g)), pradzia).toBe(true);
  });
});

describe('eismo įvykis', () => {
  const A = { kada: 'veliau', kaltas: 'kitas', ivykio_data: '2026-11-20', draudikas: 'laukiu' };
  it('draudikas dar turi laiko: pirma skambutis, antras raštas palaukia', () => {
    const p = plan('eismo-ivykis', { ...A, atsakas: 'tyli', atsakas_data: '2026-12-15' });
    expect(p.antraste).toContain('2027 m. sausio 14 d.');
    expect(p.veiksmai.siandien[0]!.id).toBe('tyli-byla');
    expect(p.veiksmai.veliau.map((v) => v.id)).toContain('antras-tyli');
    const velai = plan('eismo-ivykis', { ...A, atsakas: 'tyli', atsakas_data: '2026-11-20' });
    expect(velai.veiksmai.siandien[0]!.id).toBe('antras-tyli');
  });
  it('kaltininko draudikui Lietuvos banku negrasinama', () => {
    expect(rastas('eismo-ivykis', { ...A, draudikas: 'nemoka' }, 'skundas')).not.toContain('Lietuvos bank');
  });
  it('skundas dėl tylos neteigia, kad yra sprendimas', () => {
    const t = rastas('eismo-ivykis', { ...A, atsakas: 'tyli', atsakas_data: '2026-11-20', atsakas2: 'tyli', atsakas2_data: '2026-12-22' }, 'skundas');
    expect(t).toContain('Sprendimo iki šiol negavau');
    expect(t).not.toContain('Jūsų sprendimas');
  });
  it('delspinigių prašoma tik praėjus laikui', () => {
    const a = { ...A, atsakas: 'laimejau', atsakas_data: '2026-12-15' };
    expect(rastas('eismo-ivykis', a, 'priminimas-moketi', { veluoja: 'ne' })).not.toContain('delspinig');
    expect(rastas('eismo-ivykis', a, 'priminimas-moketi', { veluoja: 'taip' })).toContain('delspinig');
  });
});

describe('skola: pareiškimas teismui teigia tik tai, kas tikra', () => {
  const A = { irodymas: 'pavedimas', diena: 'nesutarta', rasei: 'ne', atsakas: 'tyli' };
  it('30 dienų minima tik joms praėjus', () => {
    expect(rastas('skola', { ...A, atsakas_data: '2026-12-15' }, 'duomenys-teismui')).not.toContain('Per 30 dienų');
    expect(rastas('skola', { ...A, atsakas_data: 'nezinau' }, 'duomenys-teismui')).not.toContain('Per 30 dienų');
    expect(rastas('skola', { ...A, atsakas_data: '2026-11-15' }, 'duomenys-teismui')).toContain('Per 30 dienų');
  });
  it('kliūčių nėra patvirtinama tik pasakius, kur gyvena skolininkas', () => {
    const a = { ...A, atsakas_data: '2026-11-15' };
    expect(rastas('skola', a, 'duomenys-teismui')).not.toContain('kliūčių');
    expect(rastas('skola', a, 'duomenys-teismui', { kliutys: 'yra' })).not.toContain('kliūčių');
    expect(rastas('skola', a, 'duomenys-teismui', { kliutys: 'nera' })).toContain('nėra kliūčių');
  });
});

it('bauda: nemokėjus pinigų grąžinti neprašoma', () => {
  const a = { kas: 'valstybe', ka_gavai: 'nutarimas', nutarimo_data: '2026-12-01', nutarimo_gavau: '2026-12-03', kodel_nutarimas: 'klaida', atsakas: 'laimejau', atsakas_data: '2026-12-20' };
  expect(rastas('bauda', a, 'grazinti-bauda', { mokejau: 'ne' })).not.toMatch(/Grąžinti|Mokėjimo įrodymas/);
  expect(rastas('bauda', a, 'grazinti-bauda', { mokejau: 'taip' })).toContain('Grąžinti');
});
