import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { visiKeliai } from '../src/variklis/medis.ts';
import { pirmiDarbai, sudarykPlana, type Planas } from '../src/variklis/planas.ts';
import { kaipTekstas, uzpildyk } from '../src/variklis/dokumentas.ts';

const D = ikelkDuomenis(), N = '2026-12-28';
const sit = (id: string) => D.situacijos.find((s) => s.id === id)!;
const plan = (id: string, a: Record<string, string>) => sudarykPlana(sit(id), a, D, N)!;
const tekstas = (p: Planas, id: string, r: Record<string, string> = {}) => kaipTekstas(uzpildyk(p.dokumentai.find((x) => x.id === id)!, r, p.atsakymai, p.pabaigosId, D.teiginiai, N)).replace(/\u00a0/g, ' ');

/** Etapai, po kurių klausti nebėra ko: toliau antstolis, teisininkas arba pinigai. */
const GALAS = ['laimejau', 'pralaimejau', 'istaiga_vykdo', 'sodra_vykdo', 'migracija_vykdo', 'nevykdo_sodra', 'teismas_m', 'fondas', 'neranda', 'nevykdo', 'atostogu_gincas'];

describe.each(['nesumokejo', 'atleido', 'nedarbas', 'istaiga', 'gime'])('%s: kelias iki galo', (id) => {
  const planai = visiKeliai(sit(id), '2026-12-15').map((a) => sudarykPlana(sit(id), a, D, N)!);
  it('nė vienas kelias nesibaigia raštu be klausimo, kas nutiko', () => {
    const aklavietes = new Set(planai.filter((p) => !p.padetis.eiga && !GALAS.includes(p.pabaigosId)).map((p) => `${p.pabaigosId} po ${p.padetis.zingsniai.at(-1)?.atsakas.tekstas}`));
    expect([...aklavietes]).toEqual([]);
  });
  it('pasiekiami ir „laimėjau“, ir „pralaimėjau“', () => {
    const pasiekta = planai.map((p) => p.pabaigosId);
    expect(pasiekta).toContain('pralaimejau');
    expect(pasiekta).toContain(['nesumokejo', 'atleido'].includes(id) ? 'laimejau' : 'istaiga_vykdo');
  });
  it('raštas, kurį žada atsakymas, yra ir jį mini vienas iš trijų pirmų darbų', () => {
    for (const p of planai.filter((x) => x.padetis.zingsniai.length)) {
      const zada = p.padetis.zingsniai.at(-1)!.atsakas.dokumentas;
      expect(p.dokumentai.map((x) => x.id), p.pabaigosId).toContain(zada);
      // Kartais pirma reikia paskambinti ar surasti terminą, todėl raštas gali būti antras ar trečias darbas.
      const pirmi = Object.values(p.veiksmai).flat().filter((v) => pirmiDarbai(p, []).slice(0, 3).includes(v.id) || (p.bukle === 'laukia' && v.palauk));
      expect(pirmi.map((v) => v.dokumentas), p.pabaigosId).toContain(zada);
    }
  });
});

describe('įstaiga tyli: raštas neteigia to, ko nėra', () => {
  const tyli = (kas: string, d: string) => plan('istaiga', { kas, ka: 'tyli', ka_sodra: 'tyli', atsakas: 'tyli', atsakas_data: d });
  it.each(['sodra', 'savivaldybe'])('%s: prašymas pateiktas vakar, todėl skųsti dar anksti', (kas) => {
    const p = tyli(kas, '2026-12-27');
    expect(p.bukle).toBe('laukia');
    expect(p.antraste).toContain('dar nesiųsk');
    expect(p.veiksmai.siandien.map((v) => v.id)).toContain('t-pasiruosk');
    expect(p.veiksmai.veliau.map((v) => v.id)).toContain(kas === 'sodra' ? 't-skundas-s' : 't-skundas');
    expect(p.antraste + p.santrauka).not.toContain('..');
    expect(tekstas(p, 'skundas-del-tylejimo')).not.toContain('Šis laikas baigėsi');
  });
  it('laikas baigėsi: skundas šiandien, terminas skaičiuojamas nuo atsakymo laiko pabaigos', () => {
    const p = tyli('savivaldybe', '2026-11-02');
    expect(p.antraste).toContain('Skųskis dėl tylėjimo');
    expect(tekstas(p, 'skundas-del-tylejimo')).toContain('Šis laikas baigėsi');
    // 20 darbo dienų nuo lapkričio 2 d. baigiasi lapkričio 30 d., tada dar 2 mėnesiai (sausio 30 d. – šeštadienis).
    expect(p.terminai.find((t) => t.aprasas.id === 'tyli-lagk')!.rezultatas).toMatchObject({ pradine: '2027-01-30', data: '2027-01-29' });
  });
  it('priminimo kopija pridedama tik priminus', () => {
    const p = tyli('savivaldybe', '2026-11-02');
    expect(tekstas(p, 'skundas-del-tylejimo')).not.toContain('Priminimo kopija');
    expect(tekstas(p, 'skundas-del-tylejimo', { priminiau: '2026-12-10' })).toContain('Priminimo kopija');
  });
});

it('be sutarties: 3 minimalios algos prašomos vietoj sumos, ne greta jos', () => {
  const p = plan('nesumokejo', { padetis: 'be_sutarties', diena: '2026-12-01', prasei: 'atsisake' });
  expect(tekstas(p, 'dgk-prasymas')).toContain('vietoj jos priteisti 3 minimalias');
});

describe('bandytojų radiniai: terminas nedingsta', () => {
  const N1 = { registruota: 'taip', statuso_data: '2026-11-01', kaip: 'darbdavys', stazas: 'taip', kliutis: 'ne' };
  const G1 = { ar_gime: 'taip', gimimo_data: '2026-10-15', uzregistruotas: 'taip', santuoka: 'taip', kas_tu: 'mama', darbas: 'taip' };
  it.each([['nedarbas', N1], ['gime', G1]] as const)('%s tyli: skundo laikas matomas, o per anksti skųsti neliepia', (id, a) => {
    const velu = plan(id, { ...a, atsakas: 'tyli', atsakas_data: '2026-11-02' }), anksti = plan(id, { ...a, atsakas: 'tyli', atsakas_data: '2026-12-27' });
    expect(velu.terminai.map((t) => t.aprasas.id)).toEqual(expect.arrayContaining(['tyli-sodra', 'tyli-lagk']));
    expect(pirmiDarbai(velu, []).slice(0, 2)).toEqual(['n-skundas-s', 'n-skundas-l']);
    expect(anksti.bukle).toBe('laukia');
    expect(pirmiDarbai(anksti, [])).not.toContain('n-skundas-s');
  });
  it.each([['savivaldybe', 'gauta', 'skundas_lagk'], ['sodra', 'gauta_sodra', 'skundas_sodra']])('laimėjus prieš %s ir vėl gavus atsisakymą, skundo laikas skaičiuojamas iš naujo', (kas, diena, pab) => {
    const p = plan('istaiga', { kas, ka: 'atsisake', ka_sodra: 'atsisake', [diena]: '2026-11-10', atsakas: 'laimejau', atsakas_data: '2026-12-01', atsakas2: 'atsisake', atsakas2_data: '2026-12-21' });
    expect([p.pabaigosId, p.terminai[0]!.nuo, p.terminai[0]!.rezultatas?.data]).toEqual([pab, '2026-12-21', '2027-01-21']);
  });
  it('gimus vaikui darbdavys neišleidžia: raštas, tada darbo ginčų komisija', () => {
    const a = { ...G1, atsakas: 'puse', atsakas_data: '2026-12-10' };
    expect(plan('gime', a).dokumentai[0]!.id).toBe('antras-rastas');
    const p = plan('gime', { ...a, atsakas2: 'atsisake', atsakas2_data: '2026-12-20' });
    expect(Object.values(p.veiksmai).flat().find((v) => v.id === pirmiDarbai(p, [])[0])).toMatchObject({ kur: 'dgk', dokumentas: 'dgk-atostogos' });
  });
});
