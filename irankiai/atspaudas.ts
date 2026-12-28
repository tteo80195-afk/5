import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const SAKNIS = join(import.meta.dirname, '..');

/** Visko, iš ko surenkamas vienas failas, kontrolinė suma: pagal ją testas pamato, kad failas pasenęs. */
export function atspaudas(): string {
  const h = createHash('sha256');
  const failai = ['src', 'duomenys', 'public/sriftai'].flatMap((d) => readdirSync(join(SAKNIS, d), { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name)));
  for (const f of [...failai, ...['index.html', 'vite.config.ts', 'package-lock.json', 'public/ikona.svg', 'irankiai/vienas-failas.ts', 'irankiai/duomenys.ts'].map((x) => join(SAKNIS, x))].sort()) h.update(f.slice(SAKNIS.length)).update('\0').update(readFileSync(f)).update('\0');
  return h.digest('hex');
}
