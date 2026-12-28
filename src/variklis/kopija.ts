/** Planų kopija: paprastas failas, kurį žmogus pats išsaugo ir pats įkelia kitame įrenginyje. */
import type { Atsakymai } from './tipai.ts';

export interface SavasPriminimas { id: string; data: string; tekstas: string }
export interface Byla {
  id: string;
  situacija: string;
  atsakymai: Atsakymai;
  sukurta: string;
  atlikta: string[];
  dokumentai: Record<string, Record<string, string>>;
  priminimai: SavasPriminimas[];
  /** Pildoma už kitą žmogų: jo duomenys dokumentams ir padėjėjo kontaktas (`padejejas`, `padejejo_tel`). */
  uz?: Record<string, string> | undefined;
  /** Ką žmogus užsirašė prie langelio: įstaigos id → laukai. */
  langelis?: Record<string, Record<string, string>> | undefined;
  /** Kas perkelta iš kitos šio žmogaus bylos. */
  perkelta?: Perkelta | undefined;
}
export interface Perkelta { is: string; klausimai: string[]; laukai: Record<string, string>; pastaba?: string | undefined }

const ZYME = 'ka-daryti-kai';
export const DIDZIAUSIA_KOPIJA = 2_000_000;

const arObjektas = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const zodynai = (v: unknown) => Object.fromEntries(Object.entries(arObjektas(v) ? v : {}).map(([k, d]) => [k, tikTekstai(d)]));
export const tvarkykPerkelta = (v: unknown): Perkelta | undefined => (arObjektas(v) && typeof v.is === 'string'
  ? { is: v.is, klausimai: Array.isArray(v.klausimai) ? v.klausimai.filter((x): x is string => typeof x === 'string') : [], laukai: tikTekstai(v.laukai), ...(typeof v.pastaba === 'string' ? { pastaba: v.pastaba } : {}) } : undefined);
const arData = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));
/** Paliekame tik tekstines reikšmes: kitokių programa neįrašo, o jos sulaužytų planą. */
export const tikTekstai = (v: unknown): Record<string, string> =>
  Object.fromEntries(Object.entries(arObjektas(v) ? v : {}).filter((x): x is [string, string] => typeof x[1] === 'string'));

/** Sugadintas įrašas neturi užblokuoti visos programos: netinkamą dalį praleidžiame, kitas paliekame. */
export function tvarkykBylas(v: unknown): Byla[] {
  return (Array.isArray(v) ? v : []).flatMap((b: unknown) => {
    if (!arObjektas(b) || typeof b.id !== 'string' || !b.id || typeof b.situacija !== 'string' || !arObjektas(b.atsakymai) || !arData(b.sukurta)) return [];
    return [{
      id: b.id, situacija: b.situacija, sukurta: b.sukurta, atsakymai: tikTekstai(b.atsakymai),
      ...(arObjektas(b.uz) ? { uz: tikTekstai(b.uz) } : {}),
      ...(arObjektas(b.langelis) ? { langelis: zodynai(b.langelis) } : {}),
      ...(tvarkykPerkelta(b.perkelta) ? { perkelta: tvarkykPerkelta(b.perkelta) } : {}),
      atlikta: Array.isArray(b.atlikta) ? b.atlikta.filter((x): x is string => typeof x === 'string') : [],
      dokumentai: zodynai(b.dokumentai),
      priminimai: (Array.isArray(b.priminimai) ? b.priminimai : []).filter((x: unknown): x is SavasPriminimas =>
        arObjektas(x) && typeof x.id === 'string' && arData(x.data) && typeof x.tekstas === 'string').map(({ id, data, tekstas }) => ({ id, data, tekstas })),
    }];
  });
}

export interface Kopija { bylos: Byla[]; siuntejas: Record<string, string> }

export const sudarykKopija = (k: Kopija, sukurta: string) =>
  JSON.stringify({ programa: ZYME, versija: 1, sukurta, bylos: k.bylos, siuntejas: k.siuntejas }, null, 1);

/** undefined – tai ne mūsų failas. */
export function skaitykKopija(tekstas: string): Kopija | undefined {
  try {
    const x: unknown = JSON.parse(tekstas.replace(/^\uFEFF/, ''));
    if (!arObjektas(x) || x.programa !== ZYME || !Array.isArray(x.bylos)) return undefined;
    return { bylos: tvarkykBylas(x.bylos), siuntejas: tikTekstai(x.siuntejas) };
  } catch { return undefined; }
}

/** Įkeliant nieko neperrašome: šiame įrenginyje esantis planas gali būti naujesnis. */
export function sujunk(dabar: Kopija, nauja: Kopija): Kopija & { prideta: number; buvo: number } {
  const yra = new Set(dabar.bylos.map((b) => b.id));
  const naujos = nauja.bylos.filter((b) => !yra.has(b.id) && yra.add(b.id));
  return {
    bylos: [...dabar.bylos, ...naujos].sort((a, b) => b.sukurta.localeCompare(a.sukurta)),
    siuntejas: { ...nauja.siuntejas, ...Object.fromEntries(Object.entries(dabar.siuntejas).filter(([, v]) => v)) },
    prideta: naujos.length, buvo: nauja.bylos.length - naujos.length,
  };
}
