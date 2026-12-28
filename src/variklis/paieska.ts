import type { Situacija } from './tipai.ts';

/** Mažosios raidės, be nosinių ir varnelių, tik raidės ir skaičiai. */
export const paprastink = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

const GALUNES = /(?:iausia|iausi|uosius|iuose|uose|iams|iais|iant|damas|dama|ias|iai|iui|iau|iuo|ius|ams|ais|ant|yje|ime|oje|eje|ate|ote|ite|ti|as|is|ys|us|es|os|ai|ei|ui|io|iu|ia|ie|au|uo|am|om|em|im|a|e|i|o|u|y)$/;
const saknis = (z: string) => {
  const s = z.replace(GALUNES, '');
  return s.length >= 3 ? s : z;
};
const NESVARBUS = new Set('ir is as man mane mano ka kai kaip kad su be ar del nuo iki per po uz ant pas tai jis ji jie bet nes jau dar cia tik buvo yra esu reikia daryti noriu gal the savo labai kur'.split(' '));

/** Damerau-Levenshtein atstumas, nutraukiamas viršijus ribą. */
export function atstumas(a: string, b: string, riba: number): number {
  if (Math.abs(a.length - b.length) > riba) return riba + 1;
  let p2: number[] = [], p1 = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const d = [i];
    for (let j = 1; j <= b.length; j++) {
      const k = a[i - 1] === b[j - 1] ? 0 : 1;
      d[j] = Math.min(p1[j]! + 1, d[j - 1]! + 1, p1[j - 1]! + k);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[j] = Math.min(d[j]!, p2[j - 2]! + 1);
    }
    if (Math.min(...d) > riba) return riba + 1;
    [p2, p1] = [p1, d];
  }
  return p1[b.length]!;
}

/** 0–1: kiek užklausos žodis atitinka žinomą žodį. */
function panasumas(q: string, z: string): number {
  if (q === z) return 1;
  const sq = saknis(q), sz = saknis(z);
  if (sq === sz) return 0.95;
  const trumpas = Math.min(sq.length, sz.length);
  if (trumpas >= 4 && (sq.startsWith(sz) || sz.startsWith(sq))) return 0.8;
  if (q.length >= 3 && z.startsWith(q)) return 0.75;
  if (trumpas < 4) return 0;
  const riba = trumpas >= 7 ? 2 : 1;
  const d = atstumas(sq, sz, riba);
  return d <= riba ? 0.8 - d * 0.15 : 0;
}

interface Irasas { s: Situacija; zodziai: Map<string, number>; frazes: string[] }
export interface Rastas { situacija: Situacija; balai: number }

export function sukurkPaieska(situacijos: Situacija[]): (uzklausa: string) => Rastas[] {
  const irasai: Irasas[] = situacijos.map((s) => {
    const zodziai = new Map<string, number>();
    const dek = (t: string, svoris: number) => {
      for (const z of paprastink(t).split(' ')) if (z.length > 1 && !NESVARBUS.has(z)) zodziai.set(z, Math.max(zodziai.get(z) ?? 0, svoris));
    };
    dek(s.pavadinimas, 1.2); dek(s.trumpai, 0.5); s.paieska.forEach((f) => dek(f, 1));
    return { s, zodziai, frazes: [s.pavadinimas, ...s.paieska].map(paprastink) };
  });
  /** Žodis, esantis daugelyje situacijų („pinigai“), sveria mažiau. */
  const retumas = (z: string) => {
    const n = irasai.filter((i) => i.zodziai.has(z)).length;
    return Math.log(1 + situacijos.length / Math.max(1, n));
  };
  return (uzklausa) => {
    const visa = paprastink(uzklausa);
    if (visa.length < 2) return [];
    const q = visa.split(' ').filter((z) => z.length > 1 && !NESVARBUS.has(z));
    const rez = irasai.map(({ s, zodziai, frazes }) => {
      let balai = 0;
      for (const z of q) {
        let ger = 0;
        for (const [zinomas, svoris] of zodziai) {
          const p = panasumas(z, zinomas);
          if (p > 0) ger = Math.max(ger, p * svoris * retumas(zinomas));
        }
        balai += ger;
      }
      if (visa.length >= 4 && frazes.some((f) => f.includes(visa) || (f.length >= 5 && visa.includes(f)))) balai += 2;
      return { situacija: s, balai };
    });
    const max = Math.max(...rez.map((r) => r.balai), 0);
    return rez.filter((r) => r.balai > 0.8 && r.balai >= max * 0.35).sort((a, b) => b.balai - a.balai);
  };
}
