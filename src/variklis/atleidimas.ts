import { arDarboDiena, dienuSkirtumas, pridekDarboDienu, pridekDienu, pridekMenesiu } from './datos.ts';
import { pasirinkti } from './medis.ts';
import type { Atsakymai } from './tipai.ts';

/** Įspėjimo laikas ir išeitinė pagal Darbo kodekso 57 str. 7–8 d. ir 59 str. 1 d. (teiginiai `atleido-57-*`, `atleido-59-*`). */
export interface Atleidimas {
  pagrindas: 'be_kaltes' | 'valia';
  pradzia?: string;
  ispejo?: string;
  paskutine: string;
  /** Kiek kartų ilgesnis įspėjimo laikas priklauso. */
  kartai: 1 | 2 | 3;
}

export interface AtleidimoSkaiciai {
  /** Nežinant darbo pradžios – laikoma, kad dirbta bent metus, ir tai pasakoma. */
  trumpiauNeiMetai: boolean | undefined;
  reikia: string;
  turejoIspeti: string;
  /** Kiek dienų pritrūko; `valia` atveju – darbo dienų. 0 – įspėjo laiku. */
  truko: number | undefined;
  iseitineVdu: number;
  /** Metai sueina tarp įspėjimo ir paskutinės dienos: kuria taisykle remtis, neaišku. */
  ribinis: boolean;
}

/** Ar iki tos dienos imtinai dar neišdirbti pilni metai. */
const trumpiau = (pradzia: string, iki: string) => pridekMenesiu(pradzia, 12) > pridekDienu(iki, 1);

const TRIGUBAS = ['nestumas', 'vaikas3', 'tevystes', 'vaikas14', 'negalia', 'sunki', 'pensija2'];

export function atleidimoDuomenys(a: Atsakymai): Atleidimas | undefined {
  const data = (x: string | undefined) => (x && /^\d/.test(x) ? x : undefined);
  const paskutine = data(a.paskutine);
  if (!paskutine || (a.kaip !== 'nera_darbo' && a.kaip !== 'valia')) return undefined;
  const grupes = pasirinkti(a.apsauga ?? 'ne');
  return {
    pagrindas: a.kaip === 'valia' ? 'valia' : 'be_kaltes', pradzia: data(a.pradzia_darbo), ispejo: data(a.kada), paskutine,
    kartai: grupes.some((g) => TRIGUBAS.includes(g)) ? 3 : grupes.includes('pensija5') ? 2 : 1,
  };
}

export function skaiciuokAtleidima(a: Atleidimas): AtleidimoSkaiciai {
  const naujokas = a.pradzia ? trumpiau(a.pradzia, a.paskutine) : undefined;
  /** Vėliausia diena, nuo kurios iki paskutinės darbo dienos telpa visas įspėjimo laikas. */
  const veliausia = (iki: (d: string) => string) => {
    let d = a.paskutine;
    while (iki(d) > a.paskutine) d = pridekDienu(d, -1);
    return d;
  };
  if (a.pagrindas === 'valia') {
    const turejoIspeti = veliausia((d) => pridekDarboDienu(d, 3));
    let truko = a.ispejo && 0;
    for (let d = turejoIspeti; a.ispejo && d < a.ispejo;) { d = pridekDienu(d, 1); if (arDarboDiena(d)) truko = Number(truko) + 1; }
    return { trumpiauNeiMetai: naujokas, reikia: 'prieš 3 darbo dienas', turejoIspeti, truko: a.ispejo ? Number(truko) : undefined, iseitineVdu: 6, ribinis: false };
  }
  // Įspėjimo laiką lemia, kiek dirbta įspėjimo dieną, o išeitinę – kiek dirbta iš viso.
  const naujokasIspejant = a.pradzia ? trumpiau(a.pradzia, a.ispejo ?? a.paskutine) : false;
  const kiek = (naujokasIspejant ? 2 : 1) * a.kartai;
  const turejoIspeti = veliausia((d) => (naujokasIspejant ? pridekDienu(d, kiek * 7) : pridekMenesiu(d, kiek)));
  return {
    trumpiauNeiMetai: naujokas,
    reikia: naujokasIspejant ? `prieš ${kiek} savaites` : kiek === 1 ? 'prieš 1 mėnesį' : `prieš ${kiek} mėnesius`,
    turejoIspeti, truko: a.ispejo ? Math.max(0, dienuSkirtumas(turejoIspeti, a.ispejo)) : undefined,
    iseitineVdu: naujokas ? 0.5 : 2, ribinis: naujokas !== undefined && naujokas !== naujokasIspejant,
  };
}
