import { readFileSync } from 'node:fs';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { brangiosSchema } from '../irankiai/schema.ts';
import { kaipTekstas, uzpildyk } from '../src/variklis/dokumentas.ts';
import { visiKeliai } from '../src/variklis/medis.ts';
import { pirmiDarbai, sudarykPlana, type Planas } from '../src/variklis/planas.ts';
import type { Atsakymai } from '../src/variklis/tipai.ts';

const d = ikelkDuomenis(), DABAR = '2026-12-28';
const brangios = brangiosSchema.parse(load(readFileSync(new URL('../duomenys/brangios-klaidos.yaml', import.meta.url), 'utf8')));
const planuok = (id: string, a: Atsakymai) => sudarykPlana(d.situacijos.find((s) => s.id === id)!, a, d, DABAR, DABAR)!;
const situacijos = Object.fromEntries(d.situacijos.map((s) => [s.id, JSON.stringify(s)]));
/** Teiginiai, prie kurių planas rodo įspėjimą: terminų ir darbų. */
const suIspejimu = (p: Planas) => [...p.terminai.map((t) => t.teiginys.id), ...Object.values(p.veiksmai).flat().flatMap((v) => v.teiginiai ?? [])];

describe('10 brangiausių klaidų', () => {
  it.each(brangios.map((x) => [x.id, x] as const))('%s: du skirtingi šaltiniai, teiginiai yra ir naudojami', (_, x) => {
    const adresai = [x.saltinis1, x.saltinis2].map((s) => new URL(s.nuoroda));
    expect(adresai[0]!.host).not.toBe(adresai[1]!.host);
    for (const a of adresai) expect(`${a.protocol}${a.host}`).not.toMatch(/^http:|infolex|lrvalstybe|temidy|teisesaktai/);
    for (const s of x.situacijos) expect(situacijos, s).toHaveProperty(s);
    for (const t of x.teiginiai) {
      expect(d.teiginiai, t).toHaveProperty([t]);
      expect(x.situacijos.some((s) => situacijos[s]!.includes(t)), `${t} nenaudojamas`).toBe(true);
      expect(!!d.teiginiai[t]!.teisininkas_siandien, t).toBe(x.isvada === 'nepatvirtinta');
    }
  });
  it('įspėjimas yra tik prie nepatvirtintų vietų', () => {
    const zymeti = Object.values(d.teiginiai).filter((t) => t.teisininkas_siandien).map((t) => t.id).sort();
    expect(zymeti).toEqual(brangios.filter((x) => x.isvada === 'nepatvirtinta').flatMap((x) => x.teiginiai).sort());
  });
  it('kiekviename plane, kuris remiasi nepatvirtintu teiginiu, įspėjimas matomas prie termino ar darbo', () => {
    let kiek = 0;
    for (const s of d.situacijos) for (const a of visiKeliai(s, '2026-12-20')) {
      const p = planuok(s.id, a), zymeti = p.teiginiai.filter((t) => t.teisininkas_siandien);
      if (!zymeti.length) continue;
      kiek++;
      expect(suIspejimu(p).some((id) => d.teiginiai[id]!.teisininkas_siandien), `${s.id} ${JSON.stringify(a)}`).toBe(true);
    }
    expect(kiek).toBeGreaterThan(5);
  });
});

describe('policija atsisakė tirti: skundas prokurorui', () => {
  const kelias = visiKeliai(d.situacijos.find((s) => s.id === 'kaimynas')!, '2026-12-20').find((a) => planuok('kaimynas', a).pabaigosId === 'pavojus')!;
  it('kaimynas grasina: terminas, raštas ir darbas šiandien, o ne prašymas policijai', () => {
    const p = planuok('kaimynas', { ...kelias, atsakas: 'atsisake', atsakas_data: '2026-12-27' });
    // 7 dienos nuo 2026-12-27 yra sekmadienis, 2027-01-03, todėl rodoma paskutinė darbo diena prieš Naujuosius.
    expect(p.terminai.find((t) => t.aprasas.id === 'prokuroras')!.rezultatas).toMatchObject({ data: '2026-12-31', pradine: '2027-01-03' });
    expect(p.veiksmai.dabar[0]!.id).toBe('skambink-112');
    expect(pirmiDarbai(p, []).slice(0, 2)).toEqual(['skambink-112', 'skundas-prokurorui']);
    const v = [...p.veiksmai.dabar, ...p.veiksmai.siandien];
    expect(v.find((x) => x.id === 'skundas-prokurorui')).toMatchObject({ dokumentas: 'skundas-prokurorui', kur: 'prokuratura' });
    expect(Object.values(p.veiksmai).flat().map((x) => x.dokumentas)).not.toContain('prasymas-perziureti');
    const t = kaipTekstas(uzpildyk(p.dokumentai.find((x) => x.id === 'skundas-prokurorui')!, { prokuratura: 'Kauno apygardos prokuratūra' }, p.atsakymai, p.pabaigosId, d.teiginiai, DABAR));
    expect(t).toContain('Panaikinti šį nutarimą.');
    expect(t).not.toContain('atnaujinti skundo terminą');
  });
  it('policija tyli: skundo prokurorui dar nėra', () => {
    const p = planuok('kaimynas', { ...kelias, atsakas: 'tyli', atsakas_data: '2026-12-20' });
    expect(p.dokumentai.map((x) => x.id)).not.toContain('skundas-prokurorui');
    expect(p.terminai.map((x) => x.aprasas.id)).not.toContain('prokuroras');
  });
  it('sukčiai: kelias pas prokurorą yra visur, kur rašomas pareiškimas policijai', () => {
    for (const a of visiKeliai(d.situacijos.find((s) => s.id === 'sukciai')!, '2026-12-20')) {
      const v = Object.values(planuok('sukciai', a).veiksmai).flat().map((x) => x.id);
      expect(v.includes('policija-atsisake'), JSON.stringify(a)).toBe(v.includes('policija'));
    }
  });
});
