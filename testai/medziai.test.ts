import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { eik, NEZINAU, visiKeliai } from '../src/variklis/medis.ts';
import { irasykTerminus, sudarykPlana, teiginiaiTekste } from '../src/variklis/planas.ts';
import { kaipTekstas, SIUNTEJAS, uzpildyk } from '../src/variklis/dokumentas.ts';
import type { Dokumentas, Pastraipa, Salyga, Situacija } from '../src/variklis/tipai.ts';

const d = ikelkDuomenis();
const SIANDIEN = '2026-12-28';
const DATA = '2026-12-15';

/** Suskaičiuojami faktai (`src/variklis/faktai.ts`). */
const FAKTAI: Record<string, string[]> = { atsakas: ['atsisake', 'tyli', 'puse', 'atmete', 'sodra', 'laimejau', 'pralaimejau'], atsakas_data: ['nezinau'], ispejo: ['veluota', 'laiku'], gincytina: ['taip', 'ne'], nukelta: ['taip'], garantija: ['pirmi', 'antri', 'baigesi', 'nezinoma'] };

/** Visi naudotojui rodomi situacijos tekstai. */
function tekstai(x: unknown, raktas = ''): string[] {
  if (['id', 'i', 'kai', 'nuo', 'kur', 'ikona', 'tipas', 'paieska', 'teiginiai', 'pradzia', 'is', 'jei', 'kam', 'dokumentas'].includes(raktas)) return [];
  if (typeof x === 'string') return [x];
  if (Array.isArray(x)) return x.flatMap((y) => tekstai(y));
  if (x && typeof x === 'object') return Object.entries(x).flatMap(([k, v]) => tekstai(v, k));
  return [];
}
const salygos = (s: Situacija): Salyga[] => [
  ...[...s.veiksmai, ...s.terminai, ...s.dokumentai, ...s.telefonai, ...s.klaidos, ...s.teisininkas].flatMap((x) => (x.kai ? [x.kai] : [])),
];
const pastraipos = (p: Pastraipa): string[] => (typeof p === 'string' ? [p] : [p.tekstas ?? '', p.jei ? `{{${p.jei}}}` : '', JSON.stringify(p.kai ?? ''), ...(p.sarasas ?? []).flatMap((e) => pastraipos(e))]);

describe.each(d.situacijos.map((s) => [s.id, s] as const))('%s', (_, s) => {
  const keliai = visiKeliai(s, DATA);
  const planai = keliai.map((a) => sudarykPlana(s, a, d, SIANDIEN)!);
  /** Tie patys keliai, kai datos dar tik ateis (pvz., paskutinė darbo diena). */
  const busimi = [...visiKeliai(s, '2027-01-15'),
    // Prekė gauta seniai: nuo to priklauso, ar pardavėjas dar atsako.
    ...(s.klausimai.preke_gauta ? ['2025-06-01', '2024-06-01'].flatMap((x) => keliai.filter((a) => a.preke_gauta).map((a) => ({ ...a, preke_gauta: x }))) : []),
  ].map((a) => sudarykPlana(s, a, d, SIANDIEN)!);

  it('kiekvienas kelias pasiekia pabaigą, be ratų ir aklaviečių', () => {
    expect(keliai.length).toBeGreaterThan(1);
    for (const a of keliai) expect(eik(s, a).dabar.tipas).toBe('pabaiga');
    expect(Math.max(...keliai.map((a) => eik(s, a).kelias.length))).toBeLessThanOrEqual(6);
  });

  it('nėra nepasiekiamų klausimų, atsakymų, pabaigų ar plano dalių', () => {
    const klausimai = new Set(keliai.flatMap((a) => eik(s, a).kelias));
    expect(Object.keys(s.klausimai).filter((k) => !klausimai.has(k))).toEqual([]);
    const pab = new Set(planai.map((p) => p.pabaigosId));
    expect(Object.keys(s.pabaigos).filter((k) => !pab.has(k))).toEqual([]);
    const rodoma = new Set([...planai, ...busimi].flatMap((p) => [...Object.values(p.veiksmai).flat().map((v) => `v:${v.id}`), ...p.terminai.map((t) => `t:${t.aprasas.id}`), ...p.dokumentai.map((x) => `d:${x.id}`), ...p.telefonai.map((x) => `f:${x.id}`)]));
    const visos = [...s.veiksmai.map((v) => `v:${v.id}`), ...s.terminai.map((t) => `t:${t.id}`), ...s.dokumentai.map((x) => `d:${x.id}`), ...s.telefonai.map((x) => `f:${x.id}`)];
    expect(visos.filter((x) => !rodoma.has(x))).toEqual([]);
    // Tas pats raštas keliuose etapuose turi tą patį id, bet viename plane kartotis negali.
    for (const p of planai) for (const x of [Object.values(p.veiksmai).flat(), p.dokumentai, p.telefonai, p.terminai.map((t) => t.aprasas)]) expect(new Set(x.map((y) => y.id)).size, p.pabaigosId).toBe(x.length);
  });

  it('kiekvienas kelias duoda visą planą', () => {
    planai.forEach((p, i) => {
      const kur = JSON.stringify(keliai[i]);
      expect(p.veiksmai.dabar.length + p.veiksmai.siandien.length, `veiksmai šiandien ${kur}`).toBeGreaterThanOrEqual(2);
      expect(Object.values(p.veiksmai).flat().length, `veiksmai ${kur}`).toBeGreaterThanOrEqual(4);
      expect(p.dokumentai.length, `dokumentas ${kur}`).toBeGreaterThanOrEqual(1);
      expect(p.telefonai.length, `telefonas ${kur}`).toBeGreaterThanOrEqual(1);
      expect(p.klaidos.length, `klaidos ${kur}`).toBeGreaterThanOrEqual(3);
      expect(p.teisininkas.length, `teisininkas ${kur}`).toBeGreaterThanOrEqual(1);
      expect(Object.values(p.veiksmai).flat().some((v) => v.kur), `institucija ${kur}`).toBe(true);
      expect(p.teiginiai.length, `šaltiniai ${kur}`).toBeGreaterThanOrEqual(1);
      // Mygtukas „Paruošti“ turi vesti į dokumentą, kuris šiam keliui yra.
      for (const v of Object.values(p.veiksmai).flat()) if (v.dokumentas) expect([...p.dokumentai, ...p.ankstesni].map((x) => x.id), `${v.id} ${kur}`).toContain(v.dokumentas);
      expect(p.antraste + p.santrauka).not.toMatch(/\{t:/);
    });
  });

  it('nuorodos tarp dalių galioja', () => {
    for (const v of s.veiksmai) if (v.kur) expect(d.institucijos, v.id).toHaveProperty([v.kur]);
    for (const t of s.telefonai) expect(d.institucijos, t.id).toHaveProperty([t.kam]);
    for (const t of s.terminai) {
      expect(d.teiginiai, t.id).toHaveProperty([t.teiginys]);
      for (const nuo of [t.nuo].flat()) if (!['siandien', 'dabar', 'atsakas_data'].includes(nuo)) expect(s.klausimai[nuo]?.tipas, `${t.id} nuo ${nuo}`).toBe('data');
      const teig = d.teiginiai[t.teiginys]!;
      if (teig.busena !== 'nepatikrinta') expect(teig.terminas, `${t.teiginys} be termino`).toBeTruthy();
    }
    for (const id of tekstai(s).flatMap(teiginiaiTekste)) {
      expect(d.teiginiai, id).toHaveProperty([id]);
      const t = d.teiginiai[id]!;
      if (t.busena !== 'nepatikrinta') expect(t.terminas, `{t:${id}} be termino`).toBeTruthy();
    }
    const tikrink = (k: Salyga) => {
      for (const [raktas, v] of Object.entries(k)) {
        if (raktas === 'ne') { [v as Salyga | Salyga[]].flat().forEach(tikrink); continue; }
        const galimi = FAKTAI[raktas] ?? (raktas.endsWith('_jau') && s.klausimai[raktas.slice(0, -4)]?.tipas === 'data') ? FAKTAI[raktas] ?? ['taip', 'ne'] : raktas === 'bukle' ? ['yra', 'skubu', 'praejo', 'laukia', 'nezinoma'] : raktas === 'pabaiga' ? Object.keys(s.pabaigos)
          : s.klausimai[raktas]?.tipas === 'data' ? [NEZINAU] : s.klausimai[raktas]?.atsakymai?.map((a) => a.id)
            // Ne klausimas, o tai, ką įrašo eigos atsakymas.
            ?? s.eiga.flatMap((e) => e.atsakymai.map((a) => a.irasyk?.[raktas])).filter((x) => x !== undefined).reduce<string[] | undefined>((r, x) => [...(r ?? []), x], undefined);
        expect(galimi, `sąlyga ${raktas}`).toBeDefined();
        for (const r of v as string[]) expect(galimi, `sąlyga ${raktas}`).toContain(r);
      }
    };
    salygos(s).forEach(tikrink);
  });

  it('terminų skaičiai imami tik iš teiginių, ne surašyti ranka', () => {
    const be: string[] = [];
    const patikra = (t: string, teiginiai: string[] | undefined) => {
      if (/\d+\s*(?:darbo\s+|kalendorin\S+\s+)?(?:dien|mėnes|mėn\.|savait|metų|metus|valand)/i.test(t) && !teiginiai?.length) be.push(t);
    };
    s.veiksmai.forEach((v) => [v.tekstas, ...(v.kaip ?? [])].forEach((t) => patikra(t, v.teiginiai)));
    [...s.klaidos, ...s.teisininkas].forEach((k) => patikra(k.tekstas, k.teiginiai));
    Object.values(s.pabaigos).forEach((p) => patikra(p.santrauka, undefined));
    s.telefonai.forEach((t) => [...t.sakyk, ...t.klausk].forEach((x) => patikra(x, undefined)));
    expect(be).toEqual([]);
  });

  it('nepatikrintas teiginys nesukuria datos', () => {
    const nepatikrinti = { ...d, teiginiai: Object.fromEntries(Object.entries(d.teiginiai).map(([k, t]) => [k, { ...t, busena: 'nepatikrinta' as const }])) };
    for (const a of keliai) {
      const p = sudarykPlana(s, a, nepatikrinti, SIANDIEN)!;
      expect(p.terminai.every((t) => t.tipas === 'nepatikrinta' && !t.rezultatas)).toBe(true);
    }
    for (const t of tekstai(s).filter((x) => teiginiaiTekste(x).length)) expect(irasykTerminus(t, nepatikrinti.teiginiai)).toContain('nepatikrinome');
  });

  it('terminas skaičiuojamas tik nuo klausimo, kurį žmogus matė', () => {
    planai.forEach((p, i) => p.terminai.forEach((t) => {
      const { id, nuo } = t.aprasas;
      // Kitai pusei atsakius terminas gali remtis jos atsakymo diena.
      if (![nuo].flat().some((x) => x === 'siandien' || x === 'dabar')) expect([nuo].flat().some((x) => x in p.padetis.atsakymai), `${p.pabaigosId}: ${id} ${JSON.stringify(keliai[i])}`).toBe(true);
    }));
  });

  it('dokumentai užsipildo iki galo', () => {
    const bandyk = (dok: Dokumentas, a: Record<string, string>, pab: string) => {
      const r = Object.fromEntries([...SIUNTEJAS, ...dok.laukai].map((l) => [l.id, l.tipas === 'data' ? '2026-12-01' : l.tipas === 'suma' ? '850' : l.tipas === 'pasirinkimas' ? l.variantai![0]!.id : `Reikšmė ${l.id}`]));
      // Kitos pusės parašo vieta tyčia lieka tuščia.
      const t = kaipTekstas(uzpildyk(dok, r, a, pab, d.teiginiai, SIANDIEN)).replace(/parašas: _+/, 'parašas');
      expect(t, dok.id).not.toMatch(/\{\{|undefined|____|\s\.|\s,|\(\)|\{t:/);
      expect(t.length).toBeGreaterThan(300);
      uzpildyk(dok, {}, a, pab, d.teiginiai, SIANDIEN);
      return r;
    };
    planai.forEach((p, i) => p.dokumentai.forEach((x) => bandyk(x, planai[i]!.atsakymai, p.pabaigosId)));
    for (const dok of s.dokumentai) {
      const visas = [...dok.gavejas.map((x) => (typeof x === 'string' ? x : x.tekstas + JSON.stringify(x.kai))), dok.paantraste, ...dok.pastraipos.flatMap(pastraipos), ...(dok.priedai ?? []).map((x) => (typeof x === 'string' ? x : x.tekstas + JSON.stringify(x.kai)))].join(' ');
      for (const l of dok.laukai) {
        expect(visas.includes(`{{${l.id}}}`) || l.id === 'asmens_kodas' || visas.includes(`"${l.id}":`), `${dok.id}: laukas „${l.id}“ nenaudojamas`).toBe(true);
        for (const is of [l.is ?? []].flat()) if (is !== 'atsakas_data') expect(s.klausimai[is]?.tipas, `${dok.id}.${l.id}`).toBe('data');
      }
    }
  });

  it('kalba paprasta: be kanceliarito, sakiniai trumpi', () => {
    const vartotojui = tekstai({ ...s, dokumentai: s.dokumentai.map((x) => [x.pavadinimas, x.paaiskinimas, x.kaip_pateikti, x.laukai]) });
    for (const t of vartotojui) {
      expect(t).not.toMatch(/vadovaujantis|atsižvelgiant į tai|pažymėtina|aukščiau nurodyt|šiuo atveju pažym|—/i);
      for (const sak of t.split(/(?<=[.!?])\s+/)) expect(sak.split(/\s+/).length, sak).toBeLessThanOrEqual(26);
    }
  });
});

describe('plano smulkmenos', () => {
  const s = (id: string) => d.situacijos.find((x) => x.id === id)!;
  it('įspėjimas dėl 112 rodomas tik ten, kur tinka', () => {
    const palikimas = visiKeliai(s('mirtis'), DATA).map((a) => sudarykPlana(s('mirtis'), a, d, SIANDIEN)!);
    expect(palikimas.filter((p) => p.pavojus).map((p) => p.pabaigosId).sort()).toEqual(['namuose', 'neaisku']);
  });
  it('avarijos vietoje terminas skaičiuojamas nuo atsakymo dienos', () => {
    const p = sudarykPlana(s('eismo-ivykis'), { kada: 'vietoje', suzeisti: 'taip' }, d, '2026-12-23')!;
    // Gruodžio 24, 25 ir 26 – šventės, 27 – sekmadienis.
    expect(p.terminai.map((t) => t.rezultatas?.data)).toEqual(['2026-12-30']);
  });
});

it('į žmogų ir jo vardu nerašoma vien vyriška forma', () => {
  const vyriska = /\b[Pp]rieš [a-ząčęėįšųūž]+(damas|damasis)\b|\bnesu tikras\b|\bnesi tikras\b|\bGavęs\b|\baš kaltas\b/u;
  const blogi: string[] = [];
  const eik2 = (x: unknown) => { if (typeof x === 'string') { if (vyriska.test(x)) blogi.push(x); } else if (x && typeof x === 'object') Object.values(x).forEach(eik2); };
  eik2(d.situacijos);
  expect(blogi).toEqual([]);
});
