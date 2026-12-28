/** Dvi bėdos iš karto: kurią situaciją pasiūlyti ir ką į ją perkelti. */
import { arData } from './datos.ts';
import { kitas, NEZINAU, tinka } from './medis.ts';
import type { Byla, Perkelta } from './kopija.ts';
import type { Planas } from './planas.ts';
import type { Atsakymai, Klausimas, Langelis, Situacija, Susijusi } from './tipai.ts';

/** Iki dviejų pasiūlymų pagal atsakymus. Kur gresia smurtas, daugiau darbų nesiūlome. */
export const susijusios = (p: Planas, visos: Susijusi[], l: Langelis): Susijusi[] =>
  l.nerodyti.some((x) => x.situacija === p.situacija.id && !x.istaigos && tinka(x.kai, p.atsakymai, p.pabaigosId)) ? []
    : visos.filter((x) => x.is === p.situacija.id && tinka(x.kai, p.atsakymai, p.pabaigosId)).slice(0, 2);

const tinkaKlausimui = (k: Klausimas | undefined, v: string, dabar: string) =>
  !!k && kitas(k, v) !== undefined && (k.tipas !== 'data' || v === NEZINAU || (arData(v) && !(k.riba === 'praeitis' && v > dabar) && !(k.riba === 'ateitis' && v < dabar)));

/** Atsakymai ir raštų laukai, kurie kitoje situacijoje reiškia tą patį. Netinkami klausimui atsakymai neperkeliami. */
export function perkelk(x: Susijusi, b: Pick<Byla, 'atsakymai' | 'dokumentai' | 'perkelta'>, i: Situacija, dabar: string): { atsakymai: Atsakymai; perkelta: Perkelta } {
  const atsakymai = Object.fromEntries(Object.entries(x.irasyk).flatMap(([id, v]) => {
    const r = typeof v === 'object' ? v.reiksmes[b.atsakymai[v.is] ?? ''] : v.startsWith('=') ? b.atsakymai[v.slice(1)] : v;
    return r && tinkaKlausimui(i.klausimai[id], r, dabar) ? [[id, r]] : [];
  }));
  const laukai = Object.fromEntries(x.laukai.flatMap((id) => {
    const r = [...Object.values(b.dokumentai).map((d) => d[id]), b.perkelta?.laukai[id]].find((y) => y?.trim());
    return r ? [[id, r]] : [];
  }));
  return { atsakymai, perkelta: { is: x.is, klausimai: Object.keys(atsakymai), laukai, ...(x.pastaba ? { pastaba: x.pastaba } : {}) } };
}
