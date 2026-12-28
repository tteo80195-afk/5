import { dataZodziais } from './datos.ts';
import type { Atsakymai, Klausimas, Pabaiga, Salyga, Situacija } from './tipai.ts';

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

export interface Eiga {
  /** Atsakytų klausimų id iš eilės. */
  kelias: string[];
  dabar: Zingsnis;
}

/** Eina per medį pagal atsakymus ir sustoja ties pirmu neatsakytu klausimu arba pabaiga. */
export function eik(s: Situacija, atsakymai: Atsakymai): Eiga {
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

export function pabaiga(s: Situacija, atsakymai: Atsakymai): (Pabaiga & { id: string }) | undefined {
  const { dabar } = eik(s, atsakymai);
  if (dabar.tipas !== 'pabaiga') return undefined;
  const p = s.pabaigos[dabar.id];
  if (!p) throw new Error(`${s.id}: nėra pabaigos „${dabar.id}“`);
  return { ...p, id: dabar.id };
}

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

/** Visi medžio keliai – testams ir duomenų patikrai. */
export function visiKeliai(s: Situacija, pavyzdineData?: string): Atsakymai[] {
  const rezultatas: Atsakymai[] = [];
  const eiti = (nuoroda: string, sukaupta: Atsakymai) => {
    const z = zingsnis(nuoroda);
    if (z.tipas === 'pabaiga') {
      if (!s.pabaigos[z.id]) throw new Error(`${s.id}: nėra pabaigos „${z.id}“`);
      rezultatas.push(sukaupta);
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
