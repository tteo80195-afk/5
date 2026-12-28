import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { build } from 'vite';

type Failas = { type: 'chunk' | 'asset'; fileName: string; isEntry?: boolean; imports?: string[]; facadeModuleId?: string | null; code?: string; source?: string | Uint8Array };
let failai: Failas[];
const kb = (f: Failas) => gzipSync(f.code ?? f.source!, { level: 9 }).length / 1000;
const rask = (x: string) => failai.find((f) => f.fileName === x)!;

/**
 * Laikas priklauso nuo mašinos, todėl tikriname tai, kas jį lemia: kiek suspaustų duomenų telefonas turi parsiųsti.
 * Lėtame ryšyje (1,6 Mbps = 200 kB/s, 150 ms) 100 kB + 40 kB trunka 0,7 s, dar 0,3 s dvi užklausos, tad iki 1,5 s lieka atsargos kodui paleisti.
 */
describe('pirmo ekrano dydis', () => {
  beforeAll(async () => {
    const senas = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    try {
      const r = await build({ root: join(import.meta.dirname, '..'), logLevel: 'error', build: { write: false } });
      failai = ((Array.isArray(r) ? r[0] : r) as unknown as { output: Failas[] }).output;
    } finally { process.env.NODE_ENV = senas; }
  });

  it('pradžios kodas ir stiliai su suspaudimu telpa į 100 kB', () => {
    const reikia = new Set<Failas>();
    const eik = (f: Failas) => { if (!reikia.has(f)) { reikia.add(f); f.imports?.forEach((x) => eik(rask(x))); } };
    eik(failai.find((f) => f.isEntry)!);
    failai.filter((f) => f.fileName.endsWith('.css')).forEach(eik);
    expect(reikia.size).toBeGreaterThan(1);
    expect([...reikia].reduce((s, f) => s + kb(f), 0)).toBeLessThan(100);
  });

  it('kiekvienos situacijos dalis telpa į 40 kB ir užsakoma iš anksto', () => {
    const dalys = failai.filter((f) => f.facadeModuleId?.startsWith('\0virtual:situacija/'));
    expect(dalys.length).toBeGreaterThan(15);
    const html = String(rask('index.html').source);
    for (const d of dalys) {
      expect(kb(d), d.fileName).toBeLessThan(40);
      expect(html).toContain(JSON.stringify(d.fileName));
    }
  });
});
