import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { sudarykPlana } from '../src/variklis/planas.ts';
import { kaipTekstas, uzpildyk } from '../src/variklis/dokumentas.ts';

const D = ikelkDuomenis(), N = '2026-12-28';
const plan = (id: string, a: Record<string, string>) => sudarykPlana(D.situacijos.find((s) => s.id === id)!, a, D, N, N)!;
const ids = (p: ReturnType<typeof plan>) => Object.values(p.veiksmai).flat().map((v) => v.id);
const dok = (p: ReturnType<typeof plan>, id: string, r: Record<string, string> = {}) =>
  kaipTekstas(uzpildyk(p.dokumentai.find((d) => d.id === id)!, r, p.atsakymai, p.pabaigosId, D.teiginiai, N));

describe('sukčiai: bankui jau pranešta', () => {
  it('nebeliepia pranešti iš naujo, prašo pasitikrinti ir siųsti raštą', () => {
    for (const a of <Record<string, string>[]>[{ kas: 'ne_as', kada_ne_as: '2026-12-20', bankas_ne_as: 'laukiu' }, { kas: 'pats', kada_pats: '2026-12-20', bankas_pats: 'laukiu' }]) {
      const p = plan('sukciai', a);
      expect(p.antraste).toMatch(/^(Paklausk banko|Pasitikrink, ar kortelė)/);
      expect(ids(p)).not.toContain('skambink-bankui');
      expect(p.telefonai.map((t) => t.id)).toEqual(['bankui-laukiu']);
      expect(p.veiksmai.dabar[0]!.id).toMatch(/^pasitikrink/);
    }
  });
  it('bankas tyli: kol jo laikas nepraėjo, į Lietuvos banką dar anksti; rašte nėra banko atsakymo', () => {
    const a = (d: string) => plan('sukciai', { kas: 'ne_as', kada_ne_as: '2026-11-20', bankas_ne_as: 'nesikreipiau', atsakas: 'tyli', atsakas_data: d });
    expect(a('2026-12-21').bukle).toBe('laukia');
    expect(a('2026-12-21').veiksmai.veliau.map((v) => v.id)).toContain('lb');
    const p = a('2026-11-23');
    expect(p.antraste).toMatch(/^Bankas tyli/);
    expect(p.veiksmai.siandien.map((v) => v.id)).toContain('lb');
    const t = dok(p, 'kreipimasis-lb', { atsakymas: 'SENAS' });
    expect(t).toContain('Bankas man iki šiol neatsakė.');
    expect(t).not.toMatch(/SENAS|Banko atsakymas|Su atsakymu nesutinku/);
  });
});

describe('bauda: po tylos', () => {
  const N1 = { kas: 'valstybe', ka_gavai: 'nutarimas', nutarimo_data: '2026-12-01', nutarimo_gavau: '2026-12-03', kodel_nutarimas: 'klaida' };
  it('skundas pateiktas, bet niekas neatsako: tikrinama, ar jis pasiekė teismą, ir kelias tęsiasi', () => {
    const p = plan('bauda', { ...N1, atsakas: 'tyli', atsakas_data: '2026-12-10' });
    expect(p.antraste).toContain('ar jis pasiekė teismą');
    expect(dok(p, 'prasymas-persiuntimas', { pateikiau: '2026-12-10' })).toContain('2026 m. gruodžio 10 d. pateikiau jums skundą teismui');
    expect(p.padetis.eiga?.atsakymai.map((a) => a.i)).toEqual(['panaikinta', 'moku', 'teismas']);
  });
  const P = { kas: 'valstybe', ka_gavai: 'protokolas', kaip_gavai: 'iteike', protokolo_data: '2026-12-20', kodel_protokolas: 'klaida', atsakas: 'tyli', atsakas_data: '2026-12-21' };
  it('dėl protokolo tyli: pusės baudos laikas matomas, o gavus nutarimą atsiranda skundas', () => {
    const p = plan('bauda', P);
    expect(p.antraste).toBe('Tyli? Tikrink, ar neatsirado nutarimo');
    expect(p.terminai.map((t) => t.aprasas.id)).toContain('puse-iteikta');
    expect(ids(p)).toContain('apsispresk');
    const n = plan('bauda', { ...P, atsakas2: 'atsisake', atsakas2_data: '2026-12-26' });
    expect(n.pabaigosId).toBe('nutarimas');
    expect(n.terminai.find((t) => t.aprasas.id === 'skundas-gavus')!.nuo).toBe('2026-12-26');
  });
  it('vairuotojo patvirtinimas minimas tik tada, kai jį turi', () => {
    const p = plan('bauda', { ...P, kodel_protokolas: 'ne_as', atsakas: '', atsakas_data: '' });
    expect(dok(p, 'vairavo-kitas', { patvirtinimas: 'taip' })).toMatch(/patvirtinimą raštu.*pridedu/);
    expect(dok(p, 'vairavo-kitas', { patvirtinimas: 'ne' })).not.toMatch(/patvirtinim/);
  });
  it('aikštelė siūlo mažiau: pirmos pretenzijos rašyti nebeliepia', () => {
    const p = plan('bauda', { kas: 'privati', rasei_aikstelei: 'ne', atsakas: 'puse', atsakas_data: '2026-12-20' });
    expect(ids(p)).not.toEqual(expect.arrayContaining(['privati-pretenzija']));
    expect(p.dokumentai.map((d) => d.id)).toEqual(['atsakymas-aikstelei']);
    expect(p.telefonai.map((t) => t.id)).toEqual(['aikstelei-puse']);
  });
});

describe('eismo įvykis: neapdraustas ar pabėgęs kaltininkas', () => {
  it.each(['neapdraustas', 'pabego'])('%s: visur kreipiamasi į Draudikų biurą, ne į draudiką', (kaltas) => {
    const a = { kada: 'veliau', kaltas, ivykio_data: '2026-12-10', draudikas: 'nepranesiau' };
    const p = plan('eismo-ivykis', { ...a, ivykio_data: '2026-12-27' });
    expect(p.veiksmai.siandien[0]!.tekstas).toContain('Draudikų biurui');
    expect(p.padetis.eiga!.klausimas).toContain('Draudikų biuras');
    for (const [b, id] of [[{ atsakas: 'tyli' }, 'paskutinis_biuras'], [{ atsakas: 'atsisake' }, 'gincas'], [{ atsakas: 'atsisake', atsakas2: 'puse' }, 'derybos_biuras'], [{ atsakas: 'atsisake', atsakas2: 'tyli' }, 'teismas_biuras']] as const) {
      const x = plan('eismo-ivykis', { ...a, ...b, atsakas_data: '2026-12-15', atsakas2_data: '2026-12-20' });
      expect(x.pabaigosId).toBe(id);
      expect(Object.values(x.veiksmai).flat().map((v) => v.kur)).not.toContain('draudikas');
      expect(x.telefonai.map((t) => t.kam)).not.toContain('draudikas');
    }
  });
  it('pabėgo: sveikatos žala prašoma tik tada, kai įrašyta', () => {
    const p = plan('eismo-ivykis', { kada: 'veliau', kaltas: 'pabego', ivykio_data: '2026-12-10', draudikas: 'nepranesiau' });
    expect(dok(p, 'pretenzija', { suzalojimai: 'Susitrenkiau petį' })).toContain('pakenkta mano sveikatai: Susitrenkiau petį. Prašau');
    expect(dok(p, 'pretenzija')).not.toContain('sveikatai');
  });
});

describe('skrydis', () => {
  const A = { kas: 'atsauke', kryptis: 'is_es', atstumas: 'vidutinis', pranese: 'velai' };
  it('plane nėra sakinių su sulaužytu terminu', () => {
    for (const a of [A, { ...A, atsakas: 'tyli', atsakas_data: '2026-12-20' }, { kas: 'laukiu' }]) {
      const p = plan('skrydis', a);
      expect(Object.values(p.veiksmai).flat().flatMap((v) => [v.tekstas, ...(v.kaip ?? [])]).join(' ')).not.toContain('tikslaus termino nepatikrinome');
    }
  });
  it('atšaukus primena ir pinigus už bilietą; vėlavus – ne', () => {
    expect(ids(plan('skrydis', A))).toContain('ir-bilietas');
    expect(ids(plan('skrydis', { ...A, kas: 'velavo' }))).not.toContain('ir-bilietas');
  });
  it('kur ES taisyklės negalioja, apie kompensaciją nekalbama', () => {
    const p = plan('skrydis', { kas: 'atsauke', pranese: 'velai', kryptis: 'kitur' });
    expect(p.klaidos.map((k) => k.tekstas).join(' ')).not.toMatch(/ompensacij|ypatingas/);
  });
  it('tyli: rašymo diena į skundą persikelia, atsisakius jos klausiama', () => {
    const l = (atsakas: string) => plan('skrydis', { ...A, atsakas, atsakas_data: '2026-10-01' }).dokumentai.find((d) => d.id === 'skundas-ltsa')!.laukai.filter((x) => x.id === 'pirmas_rastas');
    expect(l('tyli').map((x) => x.is)).toEqual(['atsakas_data']);
    expect(l('atsisake').map((x) => x.is)).toEqual([undefined]);
  });
});
