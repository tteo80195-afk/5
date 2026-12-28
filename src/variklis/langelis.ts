/** „Einu į įstaigą“: iš plano surenka, kur žmogus gali nueiti, ką nešti ir ką pasakyti. */
import { tinka } from './medis.ts';
import { KADA_EILE, type Planas } from './planas.ts';
import type { Dokumentas, Institucija, Langelis } from './tipai.ts';

export interface Vizitas {
  id: string;
  einu: string;
  istaiga: Institucija;
  prasyk: string[];
  /** Darbai iš plano, dėl kurių einama. */
  reikalai: string[];
  dokumentai: Dokumentas[];
  /** Kas nutiko, savais žodžiais (iš pokalbio telefonu). */
  pasakyk: string[];
  klausk: string[];
}

/** Darbas be rašto atliekamas ne vietoje arba tik galbūt: dėl jo vieno į įstaigą nesiunčiame. */
const NE_VIETOJE = /^(Jei|Kai|Skambink|Paskambink|Prisijunk|Patikrink|Pasitikrink|Pasidomėk|Suplanuok|Pasiruošk|Pridėk|Su teisininku)(?=[\s,])/, NUEIK = /nueik|atnešk/i;

export function vizitai(p: Planas, l: Langelis, institucijos: Record<string, Institucija>): Vizitas[] {
  const draudimai = l.nerodyti.filter((x) => x.situacija === p.situacija.id && tinka(x.kai, p.atsakymai, p.pabaigosId));
  if (draudimai.some((x) => !x.istaigos)) return [];
  const visi = KADA_EILE.flatMap((k) => p.veiksmai[k]);
  return l.istaigos.filter((x) => !draudimai.some((d) => d.istaigos!.includes(x.id))).flatMap((x): (Vizitas & { eile: number })[] => {
    const cia = [x.id, ...(x.dar ?? [])];
    const darbai = visi.filter((v) => cia.includes(v.kur ?? '') && (v.dokumentas ? !l.nenesk.includes(v.dokumentas) : (v.kada !== 'veliau' && !NE_VIETOJE.test(v.tekstas)) || NUEIK.test(v.tekstas)));
    if (!darbai.length) return [];
    const dokumentai = [...new Set(darbai.map((v) => v.dokumentas))].flatMap((id) => [...p.dokumentai, ...p.ankstesni].find((d) => d.id === id) ?? []);
    const t = p.telefonai.find((y) => cia.includes(y.kam));
    return [{
      id: x.id, einu: x.einu, istaiga: institucijos[x.id]!, prasyk: l.prasyk[x.prasyk], reikalai: [...new Set(darbai.map((v) => v.tekstas))], dokumentai,
      pasakyk: (t?.sakyk ?? []).map((y) => y.replace(/^Laba diena\. /, '').replace('Skambinu dėl', 'Kreipiuosi dėl')).filter((y) => !/atsiųsiu/.test(y)),
      klausk: t?.klausk ?? [], eile: visi.indexOf(darbai.find((v) => v.dokumentas) ?? darbai[0]!) - (dokumentai.length ? visi.length : 0),
    }];
  }).sort((a, b) => a.eile - b.eile).map(({ eile: _, ...v }) => v);
}

/** Pirmas sakinys prie langelio. */
export function pirmasSakinys(v: Vizitas, uz: string | undefined): string {
  const kas = v.dokumentai.map((d) => `„${d.pavadinimas.replace(/„|“/g, '')}“`).map((x) => (/^„Antras/.test(x) ? 'dėl to paties, jau antrą' : x));
  const kam = uz === undefined ? '' : uz.trim() ? `Padedu kitam žmogui: ${uz.trim()}. ` : 'Padedu kitam žmogui. ';
  const ko = kas.length === 1 ? `Atnešiau raštą ${kas[0]}. Prašau jį priimti ir užregistruoti.`
    : kas.length ? `Atnešiau raštus: ${kas.slice(0, -1).join(', ')} ir ${kas.at(-1)}. Prašau juos priimti ir užregistruoti.`
    : uz === undefined && v.pasakyk.length ? v.pasakyk.join(' ') : 'Noriu pasitarti. Trumpai pasakysiu, kas nutiko, ir parodysiu dokumentus.';
  return `Laba diena. ${kam}${ko}`;
}

export const LANGELIO_LAUKAI: { id: string; etikete: string; tipas?: 'data' | 'ilgas' }[] = [
  { id: 'darbuotojas', etikete: 'Darbuotojo vardas ir pavardė' },
  { id: 'diena', etikete: 'Vizito diena', tipas: 'data' },
  { id: 'nr', etikete: 'Registracijos numeris' },
  { id: 'pazadas', etikete: 'Ką pažadėjo ir iki kada', tipas: 'ilgas' },
];
