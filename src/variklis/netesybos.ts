import { dienuSkirtumas, pridekMenesiu } from './datos.ts';

/** Paskutinė atsiskaitymo diena, kuriai dar galioja 6 mėnesių riba (teiginys `nesumokejo-147-netesybos-riba`). */
export const RIBOS_PABAIGA = '2026-06-06';

export interface Netesybos { menesiai: number; dienos: number; suma: number; pagrindas: 'vdu' | 'skola'; riba: boolean }

/** Netesybos pagal Darbo kodekso 147 str. 2 d.: vidutinis atlyginimas arba mažesnė skola × uždelsti mėnesiai, likusios dienos – proporcingai. */
export function skaiciuokNetesybas({ vdu, skola, turejo, iki }: { vdu: number; skola: number; turejo: string; iki: string }): Netesybos {
  let menesiai = 0;
  while (pridekMenesiu(turejo, menesiai + 1) <= iki) menesiai++;
  const nuo = pridekMenesiu(turejo, menesiai);
  const dienos = Math.max(0, dienuSkirtumas(nuo, iki));
  const viso = menesiai + dienos / dienuSkirtumas(nuo, pridekMenesiu(turejo, menesiai + 1));
  const riba = turejo <= RIBOS_PABAIGA && viso > 6;
  return { menesiai, dienos, riba, pagrindas: skola < vdu ? 'skola' : 'vdu', suma: Math.round(Math.min(skola, vdu) * (riba ? 6 : viso) * 100) / 100 };
}
