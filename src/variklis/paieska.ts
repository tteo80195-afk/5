import type { Kalba, Situacija } from './tipai.ts';

/** Mažosios raidės, be nosinių ir varnelių, tik raidės ir skaičiai. */
export const paprastink = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9а-яієґ]+/g, ' ').trim();

const GALUNES = /(?:iausia|iausi|uosius|iuose|uose|iams|iais|iant|damas|dama|ias|iai|iui|iau|iuo|ius|ams|ais|ant|yje|ime|oje|eje|ate|ote|ite|ti|as|is|ys|us|es|os|ai|ei|ui|io|iu|ia|ie|au|uo|am|om|em|im|a|e|i|o|u|y)$/;
const KIRILICOS_GALUNES = /(?:ами|ями|ого|его|ому|ему|ыми|ими|ение|ения|ания|ание|ться|ают|уют|ить|ать|ять|ити|ати|ил[аио]?|ал[аио]?|ял[аио]?|ои|ыи|ии|ая|яя|ое|ее|ые|ие|іи|ов|ев|ів|ам|ям|ах|ях|ом|ем|ют|ут|ит|ет|ть|а|я|о|е|и|ы|у|ю|ь|і|є)$/;
const saknis = (z: string) => {
  const s = z.replace(GALUNES, '').replace(KIRILICOS_GALUNES, '');
  return s.length >= 3 ? s : z;
};
const NESVARBUS = new Set('ir is as man mane mano ka kai kaip kad su be ar del nuo iki per po uz ant pas tai jis ji jie bet nes jau dar cia tik buvo yra esu reikia daryti noriu gal the savo labai kur меня мне мене мені мои моя мое моі мі нас вас я он она він вона не нет ні на в с з за и и і та у от від по до из із что що как як это это mnie mi moj moja moje nie na w z za i sie sa jest do od po co jak my me i the a an is was are to of for in on at with and not no it he she'.split(' '));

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
  if (trumpas < 4 || (trumpas < 5 && /[а-я]/.test(sq))) return 0;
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

export interface KitaKalba { kalba: Kalba; rasta: Rastas[] }

/** Ieško ir rusiškai, ukrainietiškai, lenkiškai, angliškai. Lietuviška paieška turi pirmenybę, jei tinka taip pat gerai. */
export function sukurkKalbuPaieska(situacijos: Situacija[], kalbos: Kalba[]): (uzklausa: string, lietuviskai: Rastas[]) => KitaKalba | undefined {
  const tikros = new Map(situacijos.map((s) => [s.id, s]));
  const ieskikliai = kalbos.map((kalba) => ({
    kalba, ieskok: sukurkPaieska(situacijos.map((s) => ({ ...s, pavadinimas: kalba.situacijos[s.id]![0]!, trumpai: '', paieska: kalba.situacijos[s.id]! }))),
  }));
  return (uzklausa, lietuviskai) => {
    const mazosios = uzklausa.toLowerCase();
    const kirilica = /[а-яёіїєґ]/.test(mazosios);
    const tinkamos = ieskikliai.filter(({ kalba }) => (kirilica ? (/[іїєґ]/.test(mazosios) ? kalba.id === 'uk' : /[ыэъё]/.test(mazosios) ? kalba.id === 'ru' : kalba.id === 'ru' || kalba.id === 'uk') : kalba.id === 'pl' || kalba.id === 'en'));
    let ger: KitaKalba | undefined;
    for (const { kalba, ieskok } of tinkamos) {
      const rasta = ieskok(uzklausa).map((r) => ({ ...r, situacija: tikros.get(r.situacija.id)! }));
      if (rasta[0] && rasta[0].balai > (ger?.rasta[0]!.balai ?? 0)) ger = { kalba, rasta };
    }
    return ger && ger.rasta[0]!.balai > (lietuviskai[0]?.balai ?? 0) * 1.15 ? ger : undefined;
  };
}
