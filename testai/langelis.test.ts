import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { tvarkykBylas } from '../src/variklis/kopija.ts';
import { pirmasSakinys, vizitai } from '../src/variklis/langelis.ts';
import { padetis, visiKeliai } from '../src/variklis/medis.ts';
import { dokumentoPlanas, sudarykPlana } from '../src/variklis/planas.ts';
import { rastoReiksmes } from '../src/variklis/dokumentas.ts';
import { perkelk, susijusios } from '../src/variklis/susije.ts';

const D = ikelkDuomenis(), N = '2026-12-28';
const sit = (id: string) => D.situacijos.find((s) => s.id === id)!;
const plan = (id: string, a: Record<string, string>) => sudarykPlana(sit(id), a, D, N, N)!;
const ATLEIDO = { kaip: 'kalte', kada: '2026-12-01', pradzia_darbo: '2021-03-01', apsauga: 'ne', paskutine: '2026-12-15', tikslas: 'gincyti' };
const viz = (id: string, a: Record<string, string>) => vizitai(plan(id, a), D.langelis, D.institucijos);
/** Visi planai sudaromi vieną kartą: jų tūkstančiai. */
const visi = D.situacijos.flatMap((s) => visiKeliai(s, '2026-12-10').map((a) => sudarykPlana(s, a, D, N, N)!));
const TEKSTAI = JSON.stringify([D.langelis, D.susije]);

describe('einu į įstaigą', () => {
  it('raštai, pirmas sakinys ir prašymai paimti iš plano', () => {
    const v = viz('atleido', ATLEIDO)[0]!;
    expect([v.id, v.dokumentai.map((d) => d.id)]).toEqual(['dgk', ['dgk-prasymas']]);
    expect(pirmasSakinys(v, undefined)).toBe('Laba diena. Atnešiau raštą „Prašymas darbo ginčų komisijai“. Prašau jį priimti ir užregistruoti.');
    expect(pirmasSakinys(v, 'Vardenė Pavardenė')).toContain('Padedu kitam žmogui: Vardenė Pavardenė.');
    expect(v.prasyk.join(' ')).toMatch(/registracijos numer.*raštu.*skųsti/);
  });
  it('kur eiti beprasmiška ar pavojinga, kortelės nėra', () => {
    expect(viz('kaimynas', { kas: 'grasina' })).toEqual([]);
    expect(viz('skyrybos', { saugu: 'ne' })).toEqual([]);
    expect(viz('skola', { irodymas: 'pavedimas', diena: 'dar_ne', rasei: 'ne' })).toEqual([]);
    expect(viz('pardavejas', { kur: 'internetu', kas_internetu: 'persigalvojau', gavimo_data: '2026-12-20', rasei_atsisakymas: 'ne' })).toEqual([]);
    expect(viz('sukciai', { kas: 'pats', kada_pats: N, bankas_pats: 'nesikreipiau' }).map((v) => v.id)).not.toContain('bankas');
    expect(viz('dokumentai', { ka: 'pinigine', kaip: 'pavoge', kur: 'uzsienyje' }).map((v) => v.id)).not.toContain('policija');
  });
  it('visuose keliuose: yra reikalas, o sakinyje nelieka skambučio', () => {
    for (const p of visi) for (const v of vizitai(p, D.langelis, D.institucijos)) {
      expect(v.istaiga, v.id).toBeTruthy();
      expect(v.reikalai.length).toBeGreaterThan(0);
      for (const uz of [undefined, '']) expect(pirmasSakinys(v, uz) + v.pasakyk.join(' '), p.situacija.id).not.toMatch(/skambin|undefined|___/i);
    }
  });
  it('taisyklės mini tik esamas situacijas, įstaigas ir raštus', () => {
    const rastai = new Set(D.situacijos.flatMap((s) => s.dokumentai.map((d) => d.id)));
    for (const x of D.langelis.istaigos) for (const id of [x.id, ...(x.dar ?? [])]) expect(D.institucijos[id], id).toBeTruthy();
    for (const x of D.langelis.nenesk) expect(rastai, x).toContain(x);
    for (const x of D.langelis.nerodyti) for (const [k, v] of Object.entries(x.kai ?? {})) for (const r of v as string[]) expect(sit(x.situacija).klausimai[k]?.atsakymai?.map((a) => a.id), `${x.situacija}.${k}`).toContain(r);
  });
});

describe('gal nutiko ir tai', () => {
  it('nuorodos tikros: klausimai, atsakymai ir laukai yra abiejose situacijose', () => {
    const laukas = (s: string, id: string) => sit(s).dokumentai.flatMap((d) => d.laukai).find((l) => l.id === id);
    for (const x of D.susije) {
      const kur = `${x.is} → ${x.i}`;
      for (const id of x.laukai) {
        expect(laukas(x.is, id), `${kur}: ${id}`).toBeTruthy();
        expect(laukas(x.i, id)?.tipas, `${kur}: ${id}`).toBe(laukas(x.is, id)!.tipas);
      }
      for (const [k, v] of Object.entries(x.irasyk)) {
        const ats = sit(x.i).klausimai[k]!;
        expect(ats, `${kur}: ${k}`).toBeTruthy();
        const reiksmes = typeof v === 'object' ? Object.values(v.reiksmes) : v.startsWith('=') ? [] : [v];
        for (const r of reiksmes) expect(ats.atsakymai!.map((a) => a.id), `${kur}: ${k}`).toContain(r);
        const is = typeof v === 'object' ? v.is : v.startsWith('=') ? v.slice(1) : undefined;
        if (is) expect(sit(x.is).klausimai[is], `${kur}: ${is}`).toBeTruthy();
      }
    }
  });
  it('kiekviena nuoroda kam nors pasirodo, o vienam planui jų ne daugiau kaip dvi', () => {
    const matyta = new Set<unknown>();
    for (const p of visi) {
      const r = susijusios(p, D.susije, D.langelis);
      expect(r.length).toBeLessThanOrEqual(2);
      r.forEach((x) => matyta.add(x));
    }
    expect(D.susije.filter((x) => !matyta.has(x)).map((x) => `${x.is} → ${x.i}`)).toEqual([]);
  });
  it('atleido ir nesumokėjo: persikelia diena ir darbdavys, ir raštas juos rodo', () => {
    const x = susijusios(plan('atleido', ATLEIDO), D.susije, D.langelis)[0]!;
    const r = perkelk(x, { atsakymai: ATLEIDO, dokumentai: { 'dgk-prasymas': { darbdavys: 'UAB „Bandymas“', aplinkybes: 'Kita istorija' } } }, sit('nesumokejo'), N);
    expect(r).toEqual({ atsakymai: { padetis: 'isejau', diena: '2026-12-15' }, perkelta: { is: 'atleido', klausimai: ['padetis', 'diena'], laukai: { darbdavys: 'UAB „Bandymas“' } } });
    const a = { ...r.atsakymai, prasei: 'ne' }, p = plan('nesumokejo', a), d = p.dokumentai[0]!;
    expect(rastoReiksmes(d, p.dokumentai, { dokumentai: {}, perkelta: r.perkelta }, padetis(sit('nesumokejo'), a)!, {}).darbdavys).toBe('UAB „Bandymas“');
    expect(rastoReiksmes(d, p.dokumentai, { dokumentai: { [d.id]: { darbdavys: 'Kitas' } }, perkelta: r.perkelta }, dokumentoPlanas(p, d.id)!.padetis, {}).darbdavys).toBe('Kitas');
  });
  it('klausimui netinkama diena neperkeliama, o smurto plane nieko nesiūlome', () => {
    const x = D.susije.find((y) => y.is === 'atleido' && y.i === 'nesumokejo')!;
    expect(perkelk(x, { atsakymai: { ...ATLEIDO, paskutine: '2027-01-10' }, dokumentai: {} }, sit('nesumokejo'), N).atsakymai).toEqual({ padetis: 'isejau' });
    expect(susijusios(plan('skyrybos', { saugu: 'ne' }), D.susije, D.langelis)).toEqual([]);
  });
});

it('užrašai ir perkelti duomenys lieka kopijoje', () => {
  const b = { id: 'a', situacija: 'atleido', atsakymai: {}, sukurta: N, atlikta: [], dokumentai: {}, priminimai: [], langelis: { dgk: { nr: '15' } }, perkelta: { is: 'nedarbas', klausimai: ['kaip'], laukai: { darbdavys: 'UAB' } } };
  expect(tvarkykBylas([b])).toEqual([b]);
  expect(tvarkykBylas([{ ...b, langelis: 5, perkelta: 'x' }])[0]).not.toHaveProperty('perkelta');
});

it('tekstai paprasti: be brūkšnių „—“, vyriškų formų ir ilgų sakinių', () => {
  const eilutes: string[] = [];
  JSON.parse(TEKSTAI, (_, v) => { if (typeof v === 'string') eilutes.push(v); return v; });
  for (const e of eilutes.filter((x) => x.includes(' '))) expect(e).not.toMatch(/—|(?<!\p{L})(pats|vienas|pasiruošęs)(?!\p{L})/u);
  for (const e of eilutes) for (const s of e.split(/[.!?] /)) expect(s.split(/\s+/).length, s).toBeLessThanOrEqual(26);
});
