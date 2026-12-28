import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from 'js-yaml';
import type { ZodType } from 'zod';
import type { Duomenys, Grupe, Institucija, Kalba, KitaTema, Krize, Langelis, Situacija, Susijusi, Teiginys } from '../src/variklis/tipai.ts';
import { grupesSchema, institucijosSchema, kalbosSchema, kitosTemosSchema, krizesSchema, langelioSchema, situacijaSchema, susijeSchema, teiginiaiSchema } from './schema.ts';

export const APLANKAS = join(import.meta.dirname, '..', 'duomenys');
const KODAS = join(import.meta.dirname, '..', 'src');
/** Tvarka paieškoje ir šaltinių puslapyje. Pradžios ekrano tvarka – `pradzia.yaml`. */
const TVARKA = ['atleido', 'nesumokejo', 'pardavejas', 'bauda', 'depozitas', 'kaimynas', 'eismo-ivykis', 'mirtis', 'gime', 'sukciai', 'saskaita', 'antstolis', 'nedarbas', 'dokumentai', 'skrydis', 'skyrybos', 'islaikymas', 'skola', 'istaiga'];

type Mazgas = Record<string, any>;
const DALYS = ['veiksmai', 'dokumentai', 'telefonai', 'klaidos', 'teisininkas', 'terminai'] as const;

/** `[[raktas]]` pakeičia situacijos reikšme; vien iš jo sudarytas tekstas tampa pačia reikšme (sąrašu ar lauku). */
function irasyk(x: unknown, r: Mazgas, kur: string): unknown {
  const imk = (k: string) => { if (r[k] === undefined) throw new Error(`${kur}: šablonui trūksta „${k}“`); return r[k]; };
  if (typeof x === 'string') {
    const visas = /^\[\[([a-z_]+)\]\]$/.exec(x);
    return visas ? imk(visas[1]!) : x.replace(/\[\[([a-z_]+)\]\]/g, (_, k: string) => imk(k));
  }
  // Sąrašas vietoj eilutės įterpiamas kaip kelios eilutės.
  if (Array.isArray(x)) return x.flatMap((y) => { const z = irasyk(y, r, kur); return typeof y === 'string' && Array.isArray(z) ? z : [z]; });
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, irasyk(v, r, kur)]));
  return x;
}

/** Bylos eigos etapai (derybos, antras raštas, teismas...) visose situacijose panašūs, todėl aprašyti vieną kartą `sablonai.yaml`. */
function isplesk(s: Mazgas, sablonai: Record<string, Mazgas>): Mazgas {
  const { sablonai: mano = {}, ...r } = s;
  for (const [id, reiksmes] of Object.entries(mano as Record<string, Mazgas>)) {
    const v: Mazgas = { sablonas: id, ...reiksmes, id };
    const sablonas = sablonai[v.sablonas];
    if (!sablonas) throw new Error(`${s.id}: nėra šablono „${v.sablonas}“`);
    const { numatyta = {}, pabaiga, ...dalys } = sablonas;
    /** `praleisk: [trukumai]` – šablono veiksmai, kurie šiai situacijai netinka. */
    const praleista = new Set((v.praleisk ?? []).map((y: string) => `${id}-${y}`));
    const x = irasyk({ pabaiga, ...dalys }, { ...numatyta, ...v }, `${s.id}/${id}`) as Mazgas;
    // Ne kiekvieną sprendimą skundžia pagal civilinės bylos taisykles: tada etapas savo termino neturi.
    if (v.skundo_terminas?.length === 0 || (numatyta.skundo_terminas && praleista.has(`${id}-terminas`))) {
      for (const k of ['terminas', 'skubu', 'skubu_pirmas', 'praejo', 'praejo_pirmas']) delete x.pabaiga[k];
      delete x.terminai;
      for (const y of x.veiksmai) { delete y.iki; delete y.praejus; }
    }
    if (!x.pabaiga.terminas?.length) delete x.pabaiga.terminas;
    r.pabaigos = { ...r.pabaigos, [id]: { ...x.pabaiga, etapas: true } };
    // Su kuriais atsakymais į šį etapą patenkama: kitiems skirtos eilutės šioje situacijoje nereikalingos.
    const atsakymai = r.eiga.flatMap((e: Mazgas) => e.atsakymai).filter((a: Mazgas) => a.i === id).map((a: Mazgas) => a.id);
    const reikia = (y: Mazgas) => !y.kai?.atsakas || y.kai.atsakas.some((a: string) => atsakymai.includes(a));
    // Antraštė gali rodyti į kelis veiksmus (pvz., atsisakius ir tylint): lieka tik tie, kurių šiai situacijai reikia.
    const nereikia = new Set((x.veiksmai ?? []).filter((y: Mazgas) => !reikia(y) || praleista.has(y.id)).map((y: Mazgas) => y.id));
    for (const y of [r.pabaigos[id], r.pabaigos[id].laukia, ...(r.pabaigos[id].kitaip ?? [])]) for (const k of ['pirmas', 'skubu_pirmas', 'praejo_pirmas']) if (y?.[k]) {
      const lieka = [y[k]].flat().filter((v: string) => !nereikia.has(v));
      if (!lieka.length) delete y[k]; else y[k] = lieka.length > 1 ? lieka : lieka[0];
    }
    for (const d of DALYS) if (x[d]) r[d] = [...r[d], ...x[d].filter((y: Mazgas) => reikia(y) && !praleista.has(y.id)).map((y: Mazgas) => ({ ...y, kai: { ...y.kai, pabaiga: [id] } }))];
  }
  // Tuščias `iki` reiškia, kad situacija termino neturi.
  r.veiksmai = r.veiksmai.map(({ iki, ...v }: Mazgas) => (iki?.length ? { ...v, iki } : v));
  return r;
}

function skaityk<T>(failas: string, schema: ZodType, paruosk = (x: any) => x): T {
  const r = schema.safeParse(paruosk(load(readFileSync(failas, 'utf8'))));
  if (!r.success) throw new Error(`${failas}:\n${r.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n')}`);
  return r.data as T;
}

export function ikelkDuomenis(): Duomenys {
  const yaml = (sub: string) => readdirSync(join(APLANKAS, sub)).filter((f) => f.endsWith('.yaml')).map((f) => join(APLANKAS, sub, f));
  const teiginiai: Record<string, Teiginys> = {};
  for (const f of yaml('teiginiai')) for (const t of skaityk<Teiginys[]>(f, teiginiaiSchema)) {
    if (teiginiai[t.id]) throw new Error(`${f}: teiginys „${t.id}“ kartojasi`);
    teiginiai[t.id] = t;
  }
  const inst = skaityk<Institucija[]>(join(APLANKAS, 'institucijos.yaml'), institucijosSchema);
  const sablonai = load(readFileSync(join(APLANKAS, 'sablonai.yaml'), 'utf8')) as Record<string, Mazgas>;
  const situacijos = yaml('situacijos').map((f) => skaityk<Situacija>(f, situacijaSchema, (x) => isplesk(x, sablonai)));
  situacijos.sort((a, b) => TVARKA.indexOf(a.id) - TVARKA.indexOf(b.id));
  const krizes = skaityk<Krize[]>(join(APLANKAS, 'krize.yaml'), krizesSchema);
  const kalbos = skaityk<Kalba[]>(join(APLANKAS, 'kalbos.yaml'), kalbosSchema);
  const kitosTemos = skaityk<KitaTema[]>(join(APLANKAS, 'kitos-temos.yaml'), kitosTemosSchema);
  const grupes = skaityk<Grupe[]>(join(APLANKAS, 'pradzia.yaml'), grupesSchema);
  const sugrupuotos = grupes.flatMap((g) => g.situacijos).sort().join();
  if (sugrupuotos !== situacijos.map((s) => s.id).sort().join()) throw new Error(`pradzia.yaml: kiekviena situacija turi būti lygiai vienoje grupėje (dabar: ${sugrupuotos})`);
  const langelis = skaityk<Langelis>(join(APLANKAS, 'langelis.yaml'), langelioSchema);
  const susije = skaityk<Susijusi[]>(join(APLANKAS, 'susije.yaml'), susijeSchema);
  return { langelis, susije, grupes, kitosTemos, kalbos, krizes, situacijos, teiginiai, institucijos: Object.fromEntries(inst.map((i) => [i.id, i])) };
}

/** Situacijos dalis: visas jos aprašas ir teiginiai, kuriais ji remiasi. */
export interface Dalis { situacija: Situacija; teiginiai: Record<string, Teiginys> }

/**
 * Pirmam ekranui užtenka situacijų pavadinimų ir paieškos žodžių, todėl visa kita atskiriama į dalis.
 * Bendroje dalyje lieka teiginiai, kuriuos mini pats kodas arba nemini jokia situacija.
 */
export function padalink(d: Duomenys): { bendra: Duomenys; dalys: Record<string, Dalis> } {
  const kodas = readdirSync(KODAS, { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f)).map((f) => readFileSync(join(KODAS, f), 'utf8')).join('\n');
  const imk = (tinka: (id: string) => boolean) => Object.fromEntries(Object.entries(d.teiginiai).filter(([id]) => tinka(id)));
  const minimi = new Set<string>();
  const dalys = Object.fromEntries(d.situacijos.map((s): [string, Dalis] => {
    // Teiginiai minimi ir sąrašuose, ir tekste ({t:id}), todėl ieškome visame apraše.
    const zodziai = new Set(JSON.stringify(s).match(/[a-z0-9]+(?:[-_][a-z0-9]+)*/g));
    const teiginiai = imk((id) => id.startsWith(`${s.id}-`) || zodziai.has(id));
    Object.keys(teiginiai).forEach((id) => minimi.add(id));
    return [s.id, { situacija: s, teiginiai }];
  }));
  const lengvos = d.situacijos.map(({ id, pavadinimas, trumpai, ikona, paieska, raktai }) => ({ id, pavadinimas, trumpai, ikona, paieska, raktai }) as unknown as Situacija);
  return { bendra: { ...d, situacijos: lengvos, teiginiai: imk((id) => kodas.includes(`'${id}'`) || !minimi.has(id)) }, dalys };
}
