import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { kaipTekstas, uzpildyk } from '../src/variklis/dokumentas.ts';
import { sudarykPlana, type Planas } from '../src/variklis/planas.ts';
import type { Atsakymai } from '../src/variklis/tipai.ts';

const d = ikelkDuomenis();
const DABAR = '2026-12-28';
const plan = (id: string, a: Atsakymai) => sudarykPlana(d.situacijos.find((s) => s.id === id)!, a, d, DABAR)!;
const ids = (p: Planas) => Object.values(p.veiksmai).flat().map((v) => v.id);
const terminas = (p: Planas, id: string) => p.terminai.find((t) => t.aprasas.id === id)?.rezultatas?.data;
const dok = (p: Planas, id: string, r: Record<string, string> = {}) => kaipTekstas(uzpildyk(p.dokumentai.find((x) => x.id === id)!, r, p.atsakymai, p.pabaigosId, d.teiginiai, DABAR));

const ALGA = { padetis: 'dirbu', kiek: 'maziau2', diena: '2026-12-10', prasei: 'ne' };
const ATLEIDO = { kaip: 'nera_darbo', kada: '2026-12-10', pradzia_darbo: '2020-01-10', apsauga: 'ne', paskutine: '2026-12-15', tikslas: 'gincyti' };

describe('bylos eiga nesibaigia aklaviete', () => {
  it('alga: darbdavys nesutinka, komisija atmeta, lieka 1 mėnuo teismui', () => {
    const a = { ...ALGA, atsakas: 'atsisake', atsakas_data: '2026-12-11', atsakas2: 'atsisake', atsakas2_data: '2026-12-15' };
    expect(plan('nesumokejo', a).pabaigosId).toBe('komisijoje');
    expect(plan('nesumokejo', a).padetis.eiga?.atsakymai.map((x) => x.id)).toContain('atmete');
    const p = plan('nesumokejo', { ...a, atsakas3: 'atmete', atsakas3_data: '2026-12-22' });
    expect([p.pabaigosId, terminas(p, 'teismas-po')]).toEqual(['teismas', '2027-01-22']);
  });
  it('alga: derybos nepavyko, kelias veda į komisiją ir jos terminas lieka', () => {
    const p = plan('nesumokejo', { ...ALGA, atsakas: 'puse', atsakas_data: '2026-12-15', atsakas2: 'atsisake', atsakas2_data: '2026-12-20' });
    expect(p.pabaigosId).toBe('komisija');
    expect(terminas(p, 'dgk')).toBe('2027-03-10');
    expect(dok(p, 'dgk-prasymas')).toContain('Atsisakymą gavau 2026 m. gruodžio 20 d.');
  });
  it('komisija nusprendė žmogaus naudai: pirma laukiama įsigaliojimo, tada antstolis', () => {
    const a = { ...ATLEIDO, atsakas: 'sodra' };
    const p = plan('atleido', { ...a, atsakas_data: '2026-12-22' });
    expect([p.pabaigosId, p.bukle, p.antraste]).toEqual(['vykdyti', 'laukia', 'Sprendimas tavo naudai. Palauk iki 2027 m. sausio 22 d.']);
    expect(p.veiksmai.veliau.map((v) => v.id)).toContain('vykdyti-antstolis');
    const jau = plan('atleido', { ...a, atsakas_data: '2026-11-20' });
    expect(jau.antraste).toMatch(/antstol/);
    expect(jau.veiksmai.siandien.map((v) => v.id)).toContain('vykdyti-antstolis');
    expect(dok(jau, 'prasymas-antstoliui', { liko: '850', atsakas_data: '2026-11-20' })).toMatch(/priėmė 2026 m\. lapkričio 20 d\.[^]*išieškoti 850,00\sEur/);
  });
  it('atleidimas: atsisakius sumokėti kitas klausimas jau apie komisiją', () => {
    const p = plan('atleido', { ...ATLEIDO, tikslas: 'sutinku', atsakas: 'atsisake', atsakas_data: '2026-12-20' });
    expect(p.padetis.eiga?.klausimas).toBe('Kuo baigėsi ginčas komisijoje?');
    for (const id of ['dgk-pinigai', 'rastas', 'patikrink-pinigus-jau']) expect(ids(p)).not.toContain(id);
    expect(ids(p)).toContain('atsisake-dgk');
  });
  it('spaudė išeiti, o tada atleido: skaičiuojamas laikas ginčyti', () => {
    const p = plan('atleido', { kaip: 'pats', pasirasei: 'ne', atsakas: 'atsisake', atsakas_data: '2026-12-10', atsakas2: 'atsisake', atsakas2_data: '2026-12-20' });
    expect([p.pabaigosId, terminas(p, 'dgk')]).toEqual(['gincyk', '2027-01-20']);
  });
  it('depozitas: po derybų ir antro rašto galima pažymėti, kad nuomotojas paprieštaravo įsakymui', () => {
    const a = { issikraustei: 'taip', nuomotojas: 'zmogus', priezastis: 'zala', rasei: 'ne', atsakas: 'puse', atsakas_data: '2026-12-01', atsakas2: 'atsisake', atsakas2_data: '2026-11-20' };
    const p = plan('depozitas', a);
    expect(p.pabaigosId).toBe('toliau');
    expect(p.santrauka).toContain('privatus žmogus');
    const t = plan('depozitas', { ...a, atsakas3: 'tyli', atsakas3_data: '2026-12-10', atsakas4: 'tyli', atsakas4_data: '2026-12-12', atsakas5: 'atsisake', atsakas5_data: '2026-12-21' });
    expect([t.pabaigosId, terminas(t, 'ieskinys')]).toEqual(['teismas', '2027-01-04']);
  });
  it('depozitas: įmonei siūloma tarnyba, žmogui teismas', () => {
    const t = (n: string) => Object.values(plan('depozitas', { issikraustei: 'taip', nuomotojas: n, priezastis: 'zala', rasei: 'ne', atsakas: 'puse', atsakas_data: '2026-12-20' }).veiksmai).flat().map((v) => v.tekstas).join(' ');
    expect(t('imone')).toMatch(/vartotojų teisių tarnybą/);
    expect(t('zmogus')).toMatch(/teismo įsakymo/);
  });
  it('pirkinys iš privataus žmogaus: po antro rašto lieka teisininkas', () => {
    const p = plan('pardavejas', { kur: 'privatus', atsakas: 'atsisake', atsakas_data: '2026-12-10', atsakas2: 'tyli', atsakas2_data: '2026-12-20' });
    expect(p.pabaigosId).toBe('teismas_privatus');
    expect(dok(p, 'santrauka-teisininkui')).not.toMatch(/tarnyb/);
  });
  it('kitos ES šalies pardavėjas: derybose minimas Europos vartotojų centras', () => {
    const p = plan('pardavejas', { kur: 'es', kas_internetu: 'persigalvojau', gavimo_data: '2026-12-20', rasei_atsisakymas: 'ne', atsakas: 'puse', atsakas_data: '2026-12-26' });
    expect(dok(p, 'atsakymas-i-pasiulyma', { sprendimas: 'visos' })).toContain('Europos vartotojų centrą');
  });
});

it('patikslinti teiginiai turi šaltinio citatą', () => {
  for (const id of ['nesumokejo-50-kompensacija', 'depozitas-zalos-irodymas', 'depozitas-grazinimo-terminas', 'depozitas-dydzio-riba', 'pardavejas-chargeback-terminas']) {
    expect([id, d.teiginiai[id]!.busena]).toEqual([id, 'is_istraukos']);
    expect(d.teiginiai[id]!.citata, id).toBeTruthy();
  }
});

describe('U48: kortelės mokėjimo ginčas', () => {
  const g = (zadejo_data: string) => plan('pardavejas', { kur: 'internetu', kas_internetu: 'negavau', zadejo_data, rasei_negavau: 'ne' });
  it('prekė žadėta lapkričio 20 d.: į banką šiandien, preliminari riba kovo 20 d.', () => {
    const p = g('2026-11-20');
    expect(p.veiksmai.siandien.map((v) => v.id)).toContain('chargeback');
    expect(terminas(p, 'kortele')).toBe('2027-03-20');
    expect(p.terminai.find((t) => t.aprasas.id === 'kortele')!.aprasas.pavadinimas).toMatch(/Preliminari.*pasitikrink/);
    expect(dok(p, 'prasymas-bankui', { zadeta: '2026-11-20' })).toContain('turėjo pristatyti iki 2026 m. lapkričio 20 d.');
  });
  it('žadėta diena dar nepraėjo: raginti ir ginčyti mokėjimo dar anksti', () => {
    const p = g('2027-01-10');
    expect(p.antraste).toMatch(/dar nepraėjo/);
    expect(terminas(p, 'kortele')).toBeUndefined();
    expect(ids(p)).not.toContain('chargeback');
    expect(p.dokumentai.map((x) => x.id)).not.toContain('prasymas-bankui');
  });
});

it('po komisijos ir derybų visada galima pažymėti komisijos sprendimą', () => {
  for (const [id, a] of [['nesumokejo', { ...ALGA, atsakas: 'atsisake' }], ['atleido', { ...ATLEIDO, atsakas: 'atsisake' }]] as [string, Atsakymai][]) {
    expect(plan(id, { ...a, atsakas_data: '2026-12-20' }).padetis.eiga?.atsakymai.map((x) => x.id), id).toEqual(expect.arrayContaining(['atmete', 'sodra']));
  }
  const p = plan('nesumokejo', { ...ALGA, atsakas: 'puse', atsakas_data: '2026-12-12', atsakas2: 'tyli', atsakas2_data: '2026-12-14', atsakas3: 'atsisake', atsakas3_data: '2026-12-15', atsakas4: 'puse', atsakas4_data: '2026-12-16', atsakas5: 'atmete', atsakas5_data: '2026-12-20' });
  expect([p.pabaigosId, terminas(p, 'teismas-po')]).toEqual(['teismas', '2027-01-20']);
});
