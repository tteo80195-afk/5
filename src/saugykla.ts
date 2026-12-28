/** Viskas saugoma tik šiame įrenginyje (localStorage). Į tinklą nesiunčiama nieko. */
import { useEffect, useState } from 'preact/hooks';
import type { Atsakymai } from './variklis/tipai.ts';

export interface SavasPriminimas { id: string; data: string; tekstas: string }
export interface Byla {
  id: string;
  situacija: string;
  atsakymai: Atsakymai;
  sukurta: string;
  atlikta: string[];
  dokumentai: Record<string, Record<string, string>>;
  priminimai: SavasPriminimas[];
}
export interface Nustatymai { tekstas: 'iprastas' | 'didelis' | 'labai_didelis'; tema: 'sistemos' | 'sviesi' | 'tamsi' }
interface Busena {
  bylos: Byla[];
  siuntejas: Record<string, string>;
  juodrasciai: Record<string, { atsakymai: Atsakymai; byla?: string }>;
  nustatymai: Nustatymai;
}

const RAKTAS = 'ka-daryti-kai:1';
const TUSCIA = (): Busena => ({ bylos: [], siuntejas: {}, juodrasciai: {}, nustatymai: { tekstas: 'iprastas', tema: 'sistemos' } });

function skaityk(): Busena {
  try {
    const x = JSON.parse(localStorage.getItem(RAKTAS) ?? 'null') as Partial<Busena> | null;
    const t = TUSCIA();
    return x && typeof x === 'object' ? { ...t, ...x, nustatymai: { ...t.nustatymai, ...x.nustatymai } } : t;
  } catch { return TUSCIA(); }
}

let busena = skaityk();
/** false, jei naršyklė neleidžia saugoti (pvz., pilna atmintis ar privatus langas). */
export let arSaugo = true;
const klausytojai = new Set<() => void>();
const pranesk = () => klausytojai.forEach((k) => k());

export function keisk(f: (b: Busena) => Partial<Busena>) {
  busena = { ...busena, ...f(busena) };
  try { localStorage.setItem(RAKTAS, JSON.stringify(busena)); arSaugo = true; } catch { arSaugo = false; }
  pranesk();
}

export const gauk = () => busena;

export function useBusena(): Busena {
  const [, atnaujink] = useState(0);
  useEffect(() => {
    const k = () => atnaujink((n) => n + 1);
    klausytojai.add(k);
    return () => { klausytojai.delete(k); };
  }, []);
  return busena;
}

addEventListener('storage', (e) => { if (e.key === RAKTAS || e.key === null) { busena = skaityk(); pranesk(); } });

export const keiskByla = (id: string, f: (b: Byla) => Partial<Byla>) =>
  keisk((b) => ({ bylos: b.bylos.map((x) => (x.id === id ? { ...x, ...f(x) } : x)) }));

export function istrinkByla(id: string) {
  keisk((b) => ({
    bylos: b.bylos.filter((x) => x.id !== id),
    juodrasciai: Object.fromEntries(Object.entries(b.juodrasciai).filter(([, j]) => j.byla !== id)),
  }));
}

export function istrinkViska() {
  const { nustatymai } = busena;
  busena = { ...TUSCIA(), nustatymai };
  try { localStorage.removeItem(RAKTAS); } catch { /* nėra ko trinti */ }
  pranesk();
}
