import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { sudarykPlana, type Planas } from '../src/variklis/planas.ts';
import { pridekDienu } from '../src/variklis/datos.ts';
import { kaipTekstas, trukstami, uzpildyk } from '../src/variklis/dokumentas.ts';
import { visiKeliai } from '../src/variklis/medis.ts';
import type { Atsakymai } from '../src/variklis/tipai.ts';

const duomenys = ikelkDuomenis();
const DABAR = '2026-12-28';
const plan = (id: string, a: Atsakymai, dabar = DABAR, atsakyta = dabar) => sudarykPlana(duomenys.situacijos.find((s) => s.id === id)!, a, duomenys, atsakyta, dabar)!;
const dok = (p: Planas, id: string, r: Record<string, string> = {}) => {
  const d = p.dokumentai.find((x) => x.id === id)!;
  return { d, tekstas: kaipTekstas(uzpildyk(d, r, p.atsakymai, p.pabaigosId, duomenys.teiginiai, DABAR)) };
};
const visi = (p: Planas) => Object.values(p.veiksmai).flat();
const ATL = { kaip: 'valia', kada: '2026-11-24', pradzia_darbo: '2020-01-06', apsauga: 'vaikas3', paskutine: '2026-12-31', tikslas: 'gincyti' };

describe('U1: veiksmas stovi ten, kur liepia jo terminas', () => {
  it('atleido, paskutinė diena šiandien: prašymas komisijai pirmas', () => {
    const p = plan('atleido', ATL);
    expect(p.terminai[0]!.rezultatas!.data).toBe(DABAR);
    expect(p.veiksmai.dabar[0]!.id).toBe('dgk');
    expect(p.veiksmai.dabar[0]!.pastaba).toContain('šiandien');
  });
  it('tas pats išsaugotas planas persirikiuoja artėjant terminui', () => {
    const kur = (dabar: string) => { const p = plan('atleido', ATL, dabar, '2026-11-25'); return (['dabar', 'siandien', 'savaite', 'veliau'] as const).find((k) => p.veiksmai[k].some((v) => v.id === 'dgk')); };
    expect(['2026-11-25', '2026-12-24', '2026-12-25', '2026-12-27', '2026-12-28', '2027-01-05'].map(kur)).toEqual(['savaite', 'savaite', 'siandien', 'dabar', 'dabar', 'dabar']);
  });

  // Kiekvienas visų situacijų terminas: atsakymų datos parenkamos taip, kad iki jo liktų n dienų.
  for (const s of duomenys.situacijos) {
    it(`${s.id}: visi terminai su −1, 0, 1, 3 ir 10 likusių dienų`, () => {
      const patikrinti = new Set<string>();
      for (const kelias of visiKeliai(s, '2026-12-01')) {
        const bazinis = sudarykPlana(s, kelias, duomenys, DABAR, DABAR)!;
        for (const t of bazinis.terminai) {
          const veiksmai = visi(bazinis).filter((v) => v.iki?.includes(t.aprasas.id));
          if (t.tipas !== 'data') continue;
          if (!t.aprasas.kito) expect(veiksmai.length, `${s.id}: terminas „${t.aprasas.id}“ be veiksmo (${JSON.stringify(kelias)})`).toBeGreaterThan(0);
          for (const n of [-1, 0, 1, 3, 10]) {
            const dabar = pridekDienu(t.rezultatas!.data, -n);
            const p = sudarykPlana(s, kelias, duomenys, DABAR, dabar)!;
            for (const v of veiksmai) {
              const artimiausias = p.terminai.find((x) => x.tipas === 'data' && v.iki!.includes(x.aprasas.id))!;
              if (artimiausias.aprasas.id !== t.aprasas.id || p.bukle === 'laukia') continue;
              const kur = (Object.keys(p.veiksmai) as (keyof Planas['veiksmai'])[]).find((k) => p.veiksmai[k].some((x) => x.id === v.id))!;
              const laukiama = n <= 1 || (v.kada === 'dabar') ? 'dabar' : n <= 3 ? 'siandien' : v.kada;
              expect(kur, `${s.id}/${v.id}, liko ${n}`).toBe(laukiama);
              if (n <= 1 && !p.pavojus) expect(p.veiksmai.dabar[0]!.iki, `${s.id}/${v.id}, liko ${n}`).toBeDefined();
              patikrinti.add(`${t.aprasas.id}:${n}`);
            }
          }
        }
      }
      if (s.terminai.some((t) => !t.kito)) expect(patikrinti.size).toBeGreaterThan(0);
    });
  }
});

describe('U2: praėjęs terminas neatbaido', () => {
  const yra = plan('atleido', { ...ATL, kada: '2026-12-17', paskutine: '2027-01-15' });
  const abejotina = plan('atleido', { ...ATL, kada: '2026-11-20', paskutine: '2026-12-21' });
  const praejo = plan('atleido', { ...ATL, kada: '2026-09-28', paskutine: '2026-09-30' });
  it('trys būsenos, trys antraštės', () => {
    expect([yra, abejotina, praejo].map((p) => p.bukle)).toEqual(['yra', 'abejotina', 'praejo']);
    expect(new Set([yra, abejotina, praejo].map((p) => p.antraste)).size).toBe(3);
    expect(abejotina.santrauka).toContain('nuo paskutinės darbo dienos mėnuo dar nesuėjo');
    expect(abejotina.santrauka).toContain('nepatikrinome');
    expect([abejotina, praejo].map((p) => p.veiksmai.dabar[0]!.id)).toEqual(['dgk', 'dgk']);
  });
  it('prašymas atnaujinti terminą atsiranda tik praėjus', () => {
    for (const p of [abejotina, praejo]) {
      const { d, tekstas } = dok(p, 'dgk-prasymas', { velavimas: 'Gulėjau ligoninėje' });
      expect(trukstami(d, {}).map((l) => l.id)).toContain('velavimas');
      expect(tekstas).toMatch(/1\. Atnaujinti terminą kreiptis į komisiją \(Darbo kodekso 220 straipsnio 2 dalis\), nes .*Gulėjau ligoninėje\.\n/);
    }
    const { d, tekstas } = dok(yra, 'dgk-prasymas', { velavimas: 'sena reikšmė' });
    expect(d.laukai.some((l) => l.id === 'velavimas')).toBe(false);
    expect(tekstas).not.toMatch(/tnaujinti|praleidau|sena reikšmė/);
  });
});

describe('U3: DGK prašymo rekvizitai (DK 223 str. 2 d.)', () => {
  const p = plan('atleido', { ...ATL, kaip: 'nera_darbo', apsauga: 'ne' });
  it('trūkstant bet kurio privalomo punkto „Viskas įrašyta“ nerodoma', () => {
    const truksta = trukstami(p.dokumentai.find((d) => d.id === 'dgk-prasymas')!, {}).map((l) => l.id);
    for (const id of ['vardas', 'adresas', 'telefonas', 'asmens_kodas', 'saskaita', 'darbdavys', 'darbdavio_kodas', 'darbdavio_adresas', 'grizti']) expect(truksta).toContain(id);
    const n = plan('nesumokejo', { padetis: 'dirbu', kiek: 'maziau2', diena: '2026-12-10', prasei: 'laukiu' });
    expect(trukstami(n.dokumentai.find((d) => d.id === 'dgk-prasymas')!, {}).map((l) => l.id)).toEqual(expect.arrayContaining(['telefonas', 'asmens_kodas', 'saskaita', 'darbdavio_kodas']));
  });
  it('šalys, skyriai ir reikalavimas pagal pasirinkimą', () => {
    const r = { vardas: 'Vardenė Pavardenė', asmens_kodas: '00000000000', telefonas: '+370 600 00000', darbdavys: 'UAB „Pavyzdys“', darbdavio_kodas: '000000000' };
    const t = dok(p, 'dgk-prasymas', { ...r, grizti: 'ne' }).tekstas;
    for (const x of ['Ieškovas (-ė): Vardenė Pavardenė', 'Asmens kodas arba gimimo data: 00000000000', 'Tel. +370 600 00000', 'Atsakovas: UAB „Pavyzdys“, juridinio asmens kodas 000000000', 'APLINKYBĖS', 'REIKALAVIMAS', 'priteisti kompensaciją']) expect(t).toContain(x);
    expect(dok(p, 'dgk-prasymas', { ...r, grizti: 'taip' }).tekstas).toMatch(/\d\. Grąžinti mane į darbą\.\n/);
  });
  it('asmens kodas pažymėtas kaip nesaugomas visuose dokumentuose', () => {
    for (const s of duomenys.situacijos) for (const d of s.dokumentai) for (const l of d.laukai) if (/asmens.*kodas/i.test(l.etikete)) expect(l.nesaugoti, `${s.id}/${d.id}/${l.id}`).toBe(true);
  });
});

describe('U5, U8, U9: apsaugos ir pagrindai', () => {
  const su = (kaip: string, apsauga: string) => plan('atleido', { ...ATL, kaip, apsauga, kada: '2026-12-17' });
  const ids = (p: Planas) => visi(p).map((v) => v.id);
  it('nėščia, augina ketverių metų vaiką ir serga: matomos visos apsaugos ir trigubas įspėjimas', () => {
    const p = su('nera_darbo', 'nestumas,vaikas14,sergu');
    expect(ids(p)).toEqual(expect.arrayContaining(['apsauga-nestumas', 'apsauga-ilgesnis', 'apsauga-sergu']));
    expect(ids(p)).not.toContain('apsauga-dvigubas');
    expect(dok(p, 'dgk-prasymas').tekstas).toContain('tris kartus ilgesnį');
  });
  it('vaikas iki 3 metų reiškia ir trigubą įspėjimą, 2–5 metai iki pensijos – dvigubą', () => {
    expect(ids(su('nera_darbo', 'vaikas3'))).toContain('apsauga-ilgesnis');
    expect(ids(su('nera_darbo', 'pensija5'))).toContain('apsauga-dvigubas');
  });
  it('61 str. 3 d. argumentas naudojamas tik su tinkamu pagrindu', () => {
    const VAIKAS = 'Atleidimo metu auginau vaiką iki 3 metų, todėl', ATOSTOGOS = 'priežiūros atostogos, todėl darbdavio valia';
    const t = (kaip: string, a: string) => dok(su(kaip, a), 'dgk-prasymas').tekstas;
    expect(t('nera_darbo', 'vaikas3')).toContain(VAIKAS);
    for (const kaip of ['valia', 'kalte', 'isbandymas', 'neaisku']) expect(t(kaip, 'vaikas3'), kaip).not.toContain(VAIKAS);
    expect(t('neaisku', 'vaikas3')).toContain('Prašau patikrinti, ar dėl to');
    expect(ids(su('valia', 'vaikas3'))).not.toContain('apsauga-vaikas');
    expect(t('valia', 'vaikas3')).not.toContain(ATOSTOGOS);
    expect(t('valia', 'vaikas3,tevystes')).toContain(ATOSTOGOS);
  });
  it('valstybės įstaiga: argumentas prašyme tik pažymėjus', () => {
    const p = su('valia', 'ne');
    expect(ids(p)).toContain('valstybes');
    expect(dok(p, 'dgk-prasymas', { valstybes: 'taip' }).tekstas).toContain('Darbo kodekso 59 straipsnio 1 dalis');
    expect(dok(p, 'dgk-prasymas').tekstas).not.toContain('savivaldybės įstaiga');
    expect(dok(su('kalte', 'ne'), 'dgk-prasymas', { valstybes: 'taip' }).tekstas).not.toContain('savivaldybės įstaiga');
  });
});
