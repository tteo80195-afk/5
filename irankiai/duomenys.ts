import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from 'js-yaml';
import type { ZodType } from 'zod';
import type { Duomenys, Institucija, Kalba, KitaTema, Krize, Situacija, Teiginys } from '../src/variklis/tipai.ts';
import { institucijosSchema, kalbosSchema, kitosTemosSchema, krizesSchema, situacijaSchema, teiginiaiSchema } from './schema.ts';

export const APLANKAS = join(import.meta.dirname, '..', 'duomenys');
/** Tvarka pirmame ekrane. */
const TVARKA = ['atleido', 'nesumokejo', 'pardavejas', 'bauda', 'depozitas', 'kaimynas', 'eismo-ivykis', 'mirtis', 'gime', 'sukciai', 'saskaita', 'antstolis'];

function skaityk<T>(failas: string, schema: ZodType): T {
  const r = schema.safeParse(load(readFileSync(failas, 'utf8')));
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
  const situacijos = yaml('situacijos').map((f) => skaityk<Situacija>(f, situacijaSchema));
  situacijos.sort((a, b) => TVARKA.indexOf(a.id) - TVARKA.indexOf(b.id));
  const krizes = skaityk<Krize[]>(join(APLANKAS, 'krize.yaml'), krizesSchema);
  const kalbos = skaityk<Kalba[]>(join(APLANKAS, 'kalbos.yaml'), kalbosSchema);
  const kitosTemos = skaityk<KitaTema[]>(join(APLANKAS, 'kitos-temos.yaml'), kitosTemosSchema);
  return { kitosTemos, kalbos, krizes, situacijos, teiginiai, institucijos: Object.fromEntries(inst.map((i) => [i.id, i])) };
}
