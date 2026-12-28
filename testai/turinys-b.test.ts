import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { kaipTekstas, uzpildyk } from '../src/variklis/dokumentas.ts';
import { sudarykPlana, type Planas } from '../src/variklis/planas.ts';
import type { Atsakymai } from '../src/variklis/tipai.ts';

const duomenys = ikelkDuomenis();
const DABAR = '2026-12-28';
const plan = (id: string, a: Atsakymai, dabar = DABAR) => sudarykPlana(duomenys.situacijos.find((s) => s.id === id)!, a, duomenys, dabar, dabar)!;
const visi = (p: Planas) => Object.values(p.veiksmai).flat();
const tekstai = (p: Planas) => visi(p).flatMap((v) => [v.tekstas, ...(v.kaip ?? [])]).join('\n');
const dok = (p: Planas, id: string, r: Record<string, string> = {}) => kaipTekstas(uzpildyk(p.dokumentai.find((x) => x.id === id)!, r, p.atsakymai, p.pabaigosId, duomenys.teiginiai, DABAR));

describe('mirtis', () => {
  it('per šventes namuose: planas mini budintį gydytoją ir policiją', () => {
    const p = plan('mirtis', { kada: 'ka_tik', kur: 'namuose' }, '2026-12-26');
    expect(tekstai(p)).toMatch(/budintis poliklinikos gydytoj/i);
    expect(tekstai(p)).toMatch(/policij/i);
  });
  const skolos: Atsakymai = { kada: 'anksciau', mirties_data: '2026-12-20', rupestis: 'palikimas', skolos: 'taip' };
  it('kol skolos neaiškios, planas neragina imti pinigų iš mirusiojo sąskaitos', () => {
    expect(tekstai(plan('mirtis', skolos))).toContain('Pinigų iš sąskaitos neimk');
    expect(tekstai(plan('mirtis', skolos))).not.toMatch(/apmokėti laidotuv/);
  });
  it('po savivaldybės atsisakymo skundas eina prieš įspėjimą dėl palikimo, bet įspėjimas lieka', () => {
    const p = plan('mirtis', { ...skolos, atsakas: 'atsisake', atsakas_data: DABAR });
    expect(p.veiksmai.siandien[0]!.dokumentas).toBe('skundas-istaigai');
    expect(tekstai(p)).toContain('nesinaudok mirusiojo daiktais');
  });
});

describe('antstolis', () => {
  const rag: Atsakymai = { kas: 'raginimas', rag_data: '2026-12-20', sutinki: 'taip' };
  it('raginimo terminas ir mokėjimo veiksmas nedingsta nei po pirmo, nei po antro „ne“', () => {
    const pirmas = { ...rag, atsakas: 'atsisake', atsakas_data: DABAR };
    for (const a of [rag, pirmas, { ...pirmas, atsakas2: 'atsisake', atsakas2_data: DABAR }]) {
      const p = plan('antstolis', a);
      expect(p.terminai.map((t) => t.aprasas.id), p.pabaigosId).toContain('raginimas');
      expect(visi(p).some((v) => v.iki?.includes('raginimas')), p.pabaigosId).toBe(true);
    }
  });
  it('vėl nesutikus dėl įmonės siūlymo, antstolio raginimo plane nėra', () => {
    const p = plan('antstolis', { kas: 'isakymas', is_data: '2026-12-01', sutinki_t: 'taip', atsakas: 'atsisake', atsakas_data: DABAR, atsakas2: 'atsisake', atsakas2_data: DABAR });
    expect(p.pabaigosId).toBe('teismas_dalimis');
    expect(p.terminai.map((t) => t.aprasas.id)).not.toContain('raginimas');
  });
  it('antstoliui atsisakius ar tylint, skundas pirmas ir mini pirmą raštą', () => {
    for (const atsakas of ['atsisake', 'tyli']) {
      const p = plan('antstolis', { kas: 'saskaita', ar_data: '2026-12-20', atsakas, atsakas_data: DABAR });
      expect([...p.veiksmai.dabar, ...p.veiksmai.siandien][0]!.id).toBe('skundas-po');
      expect(dok(p, 'skundas')).toContain('Mano pirmo rašto kopija');
    }
  });
  it('bankroto riba remiasi tik 2027 metų pakeitimu', () => {
    const v = visi(plan('antstolis', rag)).find((x) => x.id === 'bankrotas')!;
    expect(v.tekstas).toContain('2027');
    expect(v.teiginiai).toContain('antstolis-bankrotas-2027');
  });
});

describe('dokumentai užsienyje', () => {
  it('praradus tik teises ambasada nesiūloma, praradus piniginę – siūloma', () => {
    const p = (ka: string) => plan('dokumentai', { ka, kaip: 'pavoge', kur: 'uzsienyje' });
    expect(visi(p('teises')).some((v) => v.id === 'u-ambasada')).toBe(false);
    expect(visi(p('pinigine')).some((v) => v.id === 'u-ambasada')).toBe(true);
    expect(p('teises').antraste + p('teises').santrauka).not.toMatch(/ambasad/i);
  });
  it('pranešimas netvirtina, kad pridėta dingusio dokumento kopija', () => {
    expect(dok(plan('dokumentai', { ka: 'pinigine', kaip: 'pavoge', kur: 'lietuvoje' }), 'pranesimas')).not.toContain('PRIDEDAMA');
  });
});

describe('saskaita ir nedarbas', () => {
  it('sunku mokėti už abu: santrauka mini elektrą, o prašymas dalimis siūlomas vieną kartą', () => {
    const p = plan('saskaita', { beda: 'pinigai', uz_ka_p: 'abu', bustas: 'daugiabutis' });
    expect(p.santrauka).toMatch(/elektr/i);
    expect(visi(p).filter((v) => v.dokumentas === 'dalimis').map((v) => v.id)).toEqual(['elektra-pirma']);
  });
  it('sumažinus tik dalį sąskaitos, toliau galima eiti į VERT', () => {
    const a = { beda: 'klaida', uz_ka: 'elektra', ar_rasei: 'ne', suzinojai: '2026-12-20', atsakas: 'puse', atsakas_data: DABAR };
    expect(plan('saskaita', a).antraste).toContain('per mažai');
    expect(plan('saskaita', { ...a, atsakas2: 'atsisake', atsakas2_data: DABAR }).pabaigosId).toBe('klaida_gincas');
  });
  it('jau užsiregistravus planas nebeliepia registruotis', () => {
    const p = plan('nedarbas', { registruota: 'taip', statuso_data: '2026-12-20', kaip: 'darbdavys', stazas: 'taip', kliutis: 'ne' });
    expect(p.antraste).not.toMatch(/registruok/i);
    expect(visi(p).some((v) => /^(Užsi)?registruokis/i.test(v.tekstas))).toBe(false);
  });
});
