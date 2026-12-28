/**
 * Datos be laiko juostų: viduje – ISO eilutės (YYYY-MM-DD), skaičiuojama UTC.
 * Švenčių sąrašas: Darbo kodekso 123 str. 1 d. (teiginys `bendra-sventes`).
 */
const DIENA = 86_400_000;

const pad = (n: number) => String(n).padStart(2, '0');
export const iso = (m: number, men: number, d: number) => `${String(m).padStart(4, '0')}-${pad(men)}-${pad(d)}`;
const laikas = (data: string) => Date.parse(`${data}T00:00:00Z`);
const isLaiko = (t: number) => new Date(t).toISOString().slice(0, 10);

export function arData(reiksme: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(reiksme)) return false;
  const t = laikas(reiksme);
  return !Number.isNaN(t) && isLaiko(t) === reiksme;
}

/** Šiandiena Lietuvoje, nesvarbu, kokia įrenginio laiko juosta. */
export function siandien(dabar: Date = new Date()): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Vilnius' }).format(dabar);
}

export const pridekDienu = (data: string, n: number) => isLaiko(laikas(data) + n * DIENA);
export const dienuSkirtumas = (nuo: string, iki: string) => Math.round((laikas(iki) - laikas(nuo)) / DIENA);
export const savaitesDiena = (data: string) => new Date(laikas(data)).getUTCDay();

export function pridekMenesiu(data: string, n: number): string {
  const [m, men, d] = data.split('-').map(Number) as [number, number, number];
  const viso = m * 12 + (men - 1) + n;
  const nm = Math.floor(viso / 12);
  const nmen = (viso % 12) + 1;
  const paskutine = new Date(Date.UTC(nm, nmen, 0)).getUTCDate();
  return iso(nm, nmen, Math.min(d, paskutine));
}

/** Velykų sekmadienis (Meeus/Jones/Butcher algoritmas). */
export function velykos(metai: number): string {
  const a = metai % 19, b = Math.floor(metai / 100), c = metai % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const men = Math.floor((h + l - 7 * m + 114) / 31);
  return iso(metai, men, ((h + l - 7 * m + 114) % 31) + 1);
}

function pirmasSekmadienis(metai: number, men: number): string {
  const pirma = iso(metai, men, 1);
  return pridekDienu(pirma, (7 - savaitesDiena(pirma)) % 7);
}

const talpykla = new Map<number, Map<string, string>>();

export function sventes(metai: number): Map<string, string> {
  const yra = talpykla.get(metai);
  if (yra) return yra;
  const v = velykos(metai);
  const s = new Map<string, string>([
    [iso(metai, 1, 1), 'Naujieji metai'],
    [iso(metai, 2, 16), 'Lietuvos valstybės atkūrimo diena'],
    [iso(metai, 3, 11), 'Lietuvos nepriklausomybės atkūrimo diena'],
    [v, 'Velykos'],
    [pridekDienu(v, 1), 'Antroji Velykų diena'],
    [iso(metai, 5, 1), 'Tarptautinė darbo diena'],
    [pirmasSekmadienis(metai, 5), 'Motinos diena'],
    [pirmasSekmadienis(metai, 6), 'Tėvo diena'],
    [iso(metai, 6, 24), 'Joninės'],
    [iso(metai, 7, 6), 'Valstybės diena'],
    [iso(metai, 8, 15), 'Žolinė'],
    [iso(metai, 11, 1), 'Visų šventųjų diena'],
    [iso(metai, 11, 2), 'Vėlinės'],
    [iso(metai, 12, 24), 'Kūčios'],
    [iso(metai, 12, 25), 'Kalėdos'],
    [iso(metai, 12, 26), 'Antroji Kalėdų diena'],
  ]);
  talpykla.set(metai, s);
  return s;
}

export const svente = (data: string) => sventes(Number(data.slice(0, 4))).get(data);
export const arSavaitgalis = (data: string) => savaitesDiena(data) % 6 === 0;
export const arDarboDiena = (data: string) => !arSavaitgalis(data) && !svente(data);

/** Ta pati diena, jei ji darbo, kitaip artimiausia kita darbo diena. */
export function artimiausiaDarboDiena(data: string): string {
  let d = data;
  while (!arDarboDiena(d)) d = pridekDienu(d, 1);
  return d;
}

export function ankstesneDarboDiena(data: string): string {
  let d = data;
  while (!arDarboDiena(d)) d = pridekDienu(d, -1);
  return d;
}

/** Skaičiuojama nuo kitos dienos: 1 darbo diena nuo penktadienio = pirmadienis. */
export function pridekDarboDienu(data: string, n: number): string {
  let d = data;
  for (let liko = n; liko > 0; ) {
    d = pridekDienu(d, 1);
    if (arDarboDiena(d)) liko--;
  }
  return d;
}

const MENESIAI = ['sausio', 'vasario', 'kovo', 'balandžio', 'gegužės', 'birželio', 'liepos', 'rugpjūčio', 'rugsėjo', 'spalio', 'lapkričio', 'gruodžio'];
const SAVAITE = ['sekmadienis', 'pirmadienis', 'antradienis', 'trečiadienis', 'ketvirtadienis', 'penktadienis', 'šeštadienis'];

/** „2027 m. sausio 11 d.“ */
export function dataZodziais(data: string): string {
  const [m, men, d] = data.split('-').map(Number) as [number, number, number];
  return `${m} m. ${MENESIAI[men - 1]} ${d} d.`;
}
export const dienosPavadinimas = (data: string) => SAVAITE[savaitesDiena(data)]!;
