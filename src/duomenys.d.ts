/** Bendra dalis pirmam ekranui. Kitos dalys įkeliamos per `src/dalys.ts`. */
declare module 'virtual:duomenys' {
  const d: import('./variklis/tipai.ts').Duomenys;
  export default d;
  export const dalys: Record<string, () => Promise<{ default: { situacija: import('./variklis/tipai.ts').Situacija; teiginiai: import('./variklis/tipai.ts').Duomenys['teiginiai'] } }>>;
}
