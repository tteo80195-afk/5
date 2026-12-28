import type { Teiginys, Trukme, Vienetas } from './tipai.ts';
import { arDarboDiena, artimiausiaDarboDiena, dienuSkirtumas, pridekDarboDienu, pridekDienu, pridekMenesiu, svente } from './datos.ts';

export interface TerminoRezultatas {
  /** Paskutinė diena veiksmui atlikti. */
  data: string;
  /** Data prieš perkeliant iš nedarbo dienos. */
  pradine: string;
  perkelta: boolean;
  /** Rodoma ankstesnė darbo diena, nes tikroji (`pradine`) – nedarbo, o terminas nenukeliamas. */
  anksciau?: boolean;
  /** Kodėl perkelta: šventės pavadinimas arba „savaitgalis“. */
  priezastis?: string;
}

/**
 * Terminas prasideda kitą dieną po įvykio. Mėnesiais skaičiuojamas baigiasi tą pačią mėnesio dieną
 * (jei tokios nėra – paskutinę mėnesio dieną). Jei paskutinė diena ne darbo, nukeliama į kitą darbo dieną
 * (Civilinio kodekso 1.118–1.121 str., teiginiai `bendra-terminas-*`).
 */
export function skaiciuokTermina(nuo: string, trukme: Trukme, perkelti = true): TerminoRezultatas {
  const pradine = pridekTrukme(nuo, trukme);
  if (!perkelti || arDarboDiena(pradine)) return { data: pradine, pradine, perkelta: false };
  return { data: artimiausiaDarboDiena(pradine), pradine, perkelta: true, priezastis: svente(pradine) ?? 'savaitgalis' };
}

function pridekTrukme(nuo: string, { kiek, vienetas }: Trukme): string {
  switch (vienetas) {
    case 'valandos': return pridekDienu(nuo, Math.floor(kiek / 24));
    case 'dienos': return pridekDienu(nuo, kiek);
    case 'darbo_dienos': return pridekDarboDienu(nuo, kiek);
    case 'menesiai': return pridekMenesiu(nuo, kiek);
    case 'metai': return pridekMenesiu(nuo, kiek * 12);
  }
}

/** Galininkas („per 3 mėnesius“) ir kilmininkas („per 10 dienų“) pagal lietuviškus skaitvardžius. */
const FORMOS: Record<Vienetas, [string, string, string]> = {
  valandos: ['valandą', 'valandas', 'valandų'],
  dienos: ['dieną', 'dienas', 'dienų'],
  darbo_dienos: ['darbo dieną', 'darbo dienas', 'darbo dienų'],
  menesiai: ['mėnesį', 'mėnesius', 'mėnesių'],
  metai: ['metus', 'metus', 'metų'],
};

export function daugiskaita(n: number, formos: readonly [string, string, string]): string {
  const vnt = n % 10, des = n % 100;
  if (vnt === 0 || (des >= 11 && des <= 19)) return formos[2];
  return vnt === 1 ? formos[0] : formos[1];
}

export const trukmeZodziais = (t: Trukme) => `${t.kiek} ${daugiskaita(t.kiek, FORMOS[t.vienetas])}`;

export type TerminoBukle = 'praejo' | 'siandien' | 'skubu' | 'yra_laiko';

export function terminoBukle(data: string, dabar: string): { bukle: TerminoBukle; liko: number } {
  const liko = dienuSkirtumas(dabar, data);
  return { liko, bukle: liko < 0 ? 'praejo' : liko === 0 ? 'siandien' : liko <= 7 ? 'skubu' : 'yra_laiko' };
}

export function likoZodziais(liko: number): string {
  if (liko === 0) return 'Paskutinė diena – šiandien';
  const n = Math.abs(liko);
  if (liko < 0) return `Praėjo prieš ${n} ${daugiskaita(n, FORMOS.dienos)}`;
  if (liko === 1) return 'Liko 1 diena';
  return `Liko ${n} ${daugiskaita(n, ['diena', 'dienos', 'dienų'])}`;
}

/** Įstatymai keičiasi, todėl seniau nei prieš pusmetį tikrintas faktas nebevadinamas patikrintu. */
export const arSenas = (t: Teiginys, dabar: string) => dienuSkirtumas(t.data, dabar) > 180;
/** Perskaityta redakcija ar suma nustojo galioti (pvz., po Naujųjų). */
export const nebegalioja = (t: Teiginys, dabar: string) => !!t.galioja_iki && dabar > t.galioja_iki;
export const busenaDabar = (t: Teiginys, dabar: string): Teiginys['busena'] => (t.busena === 'patikrinta' && (arSenas(t, dabar) || nebegalioja(t, dabar)) ? 'is_istraukos' : t.busena);

/** Datą rodome tik tada, kai terminą perskaitėme oficialiame puslapyje arba matėme pažodinę jo ištrauką. */
export const arRodytiData = (t: Teiginys) => !!t.terminas && (t.busena === 'patikrinta' || (t.busena === 'is_istraukos' && !!t.citata));

/**
 * Ar prie darbo verta rodyti „pasitikrink“. Tik ten, kur žmogus gali pasikliauti skaičiumi, terminu ar teise:
 * kai žyma prie kiekvienos eilutės, jos nebemato ten, kur ji svarbi.
 */
export const verta = (tekstas: string) => /\d|tikslaus termino|priklaus|turi teis|teisę|privalo|negalima|draudžiama/i.test(tekstas.replace(/\b112\b/g, ''));
