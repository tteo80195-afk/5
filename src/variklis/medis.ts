import { dataZodziais } from './datos.ts';
import type { Atsakymai, Eiga, EigosAtsakymas, Klausimas, Pabaiga, Salyga, Situacija } from './tipai.ts';

export const NEZINAU = 'nezinau';
const PABAIGA = 'pabaiga:';

export type Zingsnis = { tipas: 'klausimas'; id: string } | { tipas: 'pabaiga'; id: string };

export function zingsnis(nuoroda: string): Zingsnis {
  return nuoroda.startsWith(PABAIGA)
    ? { tipas: 'pabaiga', id: nuoroda.slice(PABAIGA.length) }
    : { tipas: 'klausimas', id: nuoroda };
}

/** Kelių atsakymų klausimo reikšmė „a,b“ → [„a“, „b“]. */
export const pasirinkti = (reiksme: string) => reiksme.split(',');

/** Kur veda atsakymas; `undefined`, jei atsakymas klausimui netinka. */
export function kitas(k: Klausimas, atsakymas: string): string | undefined {
  if (k.tipas === 'data') return atsakymas === NEZINAU ? k.nezinau : k.i;
  if (k.tipas === 'keli') return pasirinkti(atsakymas).every((x) => k.atsakymai!.some((a) => a.id === x)) ? k.i : undefined;
  return k.atsakymai?.find((a) => a.id === atsakymas)?.i;
}

export interface MedzioEiga {
  /** Atsakytų klausimų id iš eilės. */
  kelias: string[];
  dabar: Zingsnis;
}

/** Eina per medį pagal atsakymus ir sustoja ties pirmu neatsakytu klausimu arba pabaiga. */
export function eik(s: Situacija, atsakymai: Atsakymai): MedzioEiga {
  const kelias: string[] = [];
  let dabar = zingsnis(s.pradzia);
  while (dabar.tipas === 'klausimas') {
    const k = s.klausimai[dabar.id];
    if (!k) throw new Error(`${s.id}: nėra klausimo „${dabar.id}“`);
    const a = atsakymai[dabar.id];
    const toliau = a === undefined ? undefined : kitas(k, a);
    if (toliau === undefined) break;
    if (kelias.includes(dabar.id)) throw new Error(`${s.id}: ratas ties „${dabar.id}“`);
    kelias.push(dabar.id);
    dabar = zingsnis(toliau);
  }
  return { kelias, dabar };
}

/** Palieka tik atsakymus, kurie priklauso dabartiniam keliui (pakeitus ankstesnį atsakymą). */
export function tikKelio(s: Situacija, atsakymai: Atsakymai): Atsakymai {
  return Object.fromEntries(eik(s, atsakymai).kelias.map((id) => [id, atsakymai[id]!]));
}

/** Kitos pusės atsakymas saugomas kartu su medžio atsakymais, bet medžiui nepriklauso: pakeitus klausimą jis dingsta. */
export const ATSAKAS = 'atsakas', ATSAKO_DIENA = 'atsakas_data';

/** Žmogus gali grįžti kelis kartus: pirmas atsakymas – `atsakas`, antras – `atsakas2` ir t. t. */
export const atsakoRaktas = (n: number) => (n === 1 ? ATSAKAS : `${ATSAKAS}${n}`);

export interface EigosZingsnis { eiga: Eiga; atsakas: EigosAtsakymas; diena: string }
export interface Padetis {
  /** Pabaiga, kurioje žmogus buvo prieš paskutinį kitos pusės atsakymą. */
  pagrindas: string;
  pabaiga: Pabaiga & { id: string };
  /** Atsakymai kartu su tuo, ką pakeitė kitos pusės atsakymai. */
  atsakymai: Atsakymai;
  /** Kas jau atsakyta, iš eilės. */
  zingsniai: EigosZingsnis[];
  /** Ko klausti, kai žmogus grįš. */
  eiga?: Eiga | undefined;
}

export function padetis(s: Situacija, atsakymai: Atsakymai): Padetis | undefined {
  const { dabar } = eik(s, atsakymai);
  if (dabar.tipas !== 'pabaiga') return undefined;
  const imk = (id: string) => {
    const p = s.pabaigos[id];
    if (!p) throw new Error(`${s.id}: nėra pabaigos „${id}“`);
    return { ...p, id };
  };
  let x: Padetis = { pagrindas: dabar.id, pabaiga: imk(dabar.id), atsakymai, zingsniai: [] };
  for (;;) {
    const sena = x;
    const eiga = s.eiga.find((e) => tinka(e.kai, sena.atsakymai, sena.pabaiga.id));
    // Likus toje pačioje pabaigoje to paties klausimo antrą kartą neužduodame.
    if (!eiga || sena.zingsniai.some((z) => z.eiga === eiga)) return sena;
    const raktas = atsakoRaktas(sena.zingsniai.length + 1);
    const atsakas = eiga.atsakymai.find((a) => a.id === atsakymai[raktas]);
    if (!atsakas) return { ...sena, eiga };
    const diena = atsakymai[`${raktas}_data`] ?? NEZINAU;
    const nauja = atsakas.i ? imk(atsakas.i) : sena.pabaiga;
    const irasyta = Object.fromEntries(Object.entries(atsakas.irasyk ?? {}).flatMap(([k, v]) => {
      const r = v.startsWith('=') ? atsakymai[v.slice(1)] : v;
      return r ? [[k, r]] : [];
    }));
    x = {
      pagrindas: sena.pabaiga.id, zingsniai: [...sena.zingsniai, { eiga, atsakas, diena }],
      pabaiga: {
        ...nauja, ...(nauja.kartu ? { terminas: nauja.terminas ?? sena.pabaiga.terminas } : {}),
        // Sava antraštė nustelbia ir „laikas baigiasi“ variantus: tai pasakys pats terminas.
        ...(atsakas.antraste ? { antraste: atsakas.antraste, skubu: undefined, praejo: undefined, laukia: undefined, kitaip: undefined, pirmas: undefined } : {}),
        ...(atsakas.pirmas ? { pirmas: atsakas.pirmas, ...(!atsakas.antraste && nauja.kitaip ? { kitaip: nauja.kitaip.map((x) => ({ ...x, pirmas: atsakas.pirmas! })) } : {}) } : {}),
        ...(atsakas.santrauka ? { santrauka: atsakas.santrauka } : {}),
        ...(atsakas.laukia ? { laukia: atsakas.laukia } : {}),
      },
      atsakymai: { ...sena.atsakymai, ...irasyta, ...(atsakas.dienai ? { [atsakas.dienai]: diena } : {}), [ATSAKAS]: atsakas.id, [ATSAKO_DIENA]: diena },
    };
  }
}

/** Ar klausta, kada rašei ar kreipeisi (o ne kada gavai atsakymą). */
export const arSiuntimoDiena = (z: EigosZingsnis) => z.atsakas.id === 'tyli' || /raštą|rašei|pretenziją\?$/.test(z.atsakas.diena);

/** Atsakymai be paskutinių kitos pusės atsakymų: lieka `kiek` pirmųjų. */
export const beAtsakymu = (atsakymai: Atsakymai, kiek: number): Atsakymai => Object.fromEntries(Object.entries(atsakymai).filter(([k]) => {
  const m = /^atsakas(\d*)(_data)?$/.exec(k);
  return !m || Number(m[1] || 1) <= kiek;
}));

export function tinka(kai: Salyga | undefined, atsakymai: Atsakymai, pabaigosId: string): boolean {
  if (!kai) return true;
  return Object.entries(kai).every(([raktas, reiksme]) => {
    if (reiksme === undefined) return true;
    if (raktas === 'ne') return ![reiksme as Salyga | Salyga[]].flat().some((x) => tinka(x, atsakymai, pabaigosId));
    const tikra = raktas === 'pabaiga' ? pabaigosId : atsakymai[raktas];
    return tikra !== undefined && pasirinkti(tikra).some((x) => (reiksme as string[]).includes(x));
  });
}

/** Klausimai ir atsakymai žodžiais: žmogus mato, kuo remiasi planas, ir pastebi klaidą. */
export const atsakymaiZodziais = (s: Situacija, atsakymai: Atsakymai): [string, string][] => eik(s, atsakymai).kelias.map((id) => {
  const k = s.klausimai[id]!, a = atsakymai[id]!;
  return [k.klausimas, k.tipas === 'data' ? (a === NEZINAU ? 'Tikslios dienos nežinau' : dataZodziais(a)) : k.atsakymai!.filter((x) => pasirinkti(a).includes(x.id)).map((x) => x.tekstas).join('; ')];
});

/** Kiek daugiausia klausimų dar liko – sąžiningam pažangos rodikliui. */
export function likoDaugiausia(s: Situacija, nuoroda: string): number {
  const z = zingsnis(nuoroda);
  if (z.tipas === 'pabaiga') return 0;
  return 1 + Math.max(...iseigos(s.klausimai[z.id]!).map(([, i]) => likoDaugiausia(s, i)));
}

/** Visi galimi [atsakymas, kur veda]. Datai – pavyzdinė data ir „nežinau“. */
export function iseigos(k: Klausimas, pavyzdineData = '2026-12-01'): [string, string][] {
  if (k.tipas === 'data') {
    const r: [string, string][] = [];
    if (k.i) r.push([pavyzdineData, k.i]);
    if (k.nezinau) r.push([NEZINAU, k.nezinau]);
    return r;
  }
  if (k.tipas === 'keli') {
    const visi = k.atsakymai!.map((a) => a.id);
    return [...visi, visi.filter((x) => x !== 'ne').join(',')].map((a) => [a, k.i!]);
  }
  return (k.atsakymai ?? []).map((a) => [a.id, a.i!]);
}

/**
 * Visi medžio keliai – testams ir duomenų patikrai. Nuo trečio kitos pusės atsakymo ta pati etapų seka
 * imama vieną kartą, o ne su kiekvienu pradinių atsakymų deriniu: kitaip kelių būtų dešimtys tūkstančių.
 */
export function visiKeliai(s: Situacija, pavyzdineData?: string): Atsakymai[] {
  const rezultatas: Atsakymai[] = [], sekos = new Set<string>();
  const eiti = (nuoroda: string, sukaupta: Atsakymai) => {
    const z = zingsnis(nuoroda);
    if (z.tipas === 'pabaiga') {
      if (!s.pabaigos[z.id]) throw new Error(`${s.id}: nėra pabaigos „${z.id}“`);
      rezultatas.push(sukaupta);
      const grizo = (sukaupta: Atsakymai) => {
        const p = padetis(s, sukaupta)!, raktas = atsakoRaktas(p.zingsniai.length + 1);
        for (const a of p.eiga?.atsakymai ?? []) {
          const seka = [z.id, ...p.zingsniai.map((x) => x.atsakas), a].map((x) => (typeof x === 'string' ? x : `${x.id}>${x.i ?? ''}`)).join('|');
          if (p.zingsniai.length > 1 && sekos.size === sekos.add(seka).size) continue;
          const naujas = { ...sukaupta, [raktas]: a.id, [`${raktas}_data`]: pavyzdineData ?? '2026-12-01' };
          rezultatas.push(naujas, ...(p.zingsniai.length ? [] : [{ ...naujas, [`${raktas}_data`]: NEZINAU }]));
          grizo(naujas);
        }
      };
      grizo(sukaupta);
      return;
    }
    const k = s.klausimai[z.id];
    if (!k) throw new Error(`${s.id}: nėra klausimo „${z.id}“`);
    if (z.id in sukaupta) throw new Error(`${s.id}: ratas ties „${z.id}“`);
    const ies = iseigos(k, pavyzdineData);
    if (!ies.length) throw new Error(`${s.id}: aklavietė „${z.id}“`);
    for (const [a, i] of ies) eiti(i, { ...sukaupta, [z.id]: a });
  };
  eiti(s.pradzia, {});
  return rezultatas;
}
