/** Iki kokios sumos ieškinio mokestis yra 3 procentai (teiginys `depozitas-ieskinys-kaina`). */
export const MOKESCIO_RIBA = 30000;
const centai = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;

/**
 * Kiek kainuoja teismo įsakymas: ketvirtadalis ieškinio mokesčio (3 procentai, bent 20 eurų), bet ne mažiau kaip 10 eurų.
 * Internetu – 75 procentai, bet ne mažiau kaip 5 eurai.
 */
export function isakymoMokestis(skola: number): { popieriuje: number; internetu: number } {
  const popieriuje = Math.max(10, Math.max(20, skola * 0.03) / 4);
  return { popieriuje: centai(popieriuje), internetu: centai(Math.max(5, popieriuje * 0.75)) };
}
