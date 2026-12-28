/** Visų dokumentų visi variantai su pavyzdžių duomenimis, akims perskaityti: node irankiai/dokumentu-perziura.ts [situacija] */
import { ikelkDuomenis } from './duomenys.ts';
import { visiKeliai } from '../src/variklis/medis.ts';
import { sudarykPlana } from '../src/variklis/planas.ts';
import { kaipTekstas, SIUNTEJAS, uzpildyk } from '../src/variklis/dokumentas.ts';
import { siandien } from '../src/variklis/datos.ts';

const d = ikelkDuomenis();
for (const s of d.situacijos.filter((x) => !process.argv[2] || x.id === process.argv[2])) {
  const matyti = new Set<string>();
  for (const a of visiKeliai(s, siandien())) {
    const p = sudarykPlana(s, a, d, siandien())!;
    for (const dok of p.dokumentai) {
      const r = Object.fromEntries([...SIUNTEJAS, ...dok.laukai].map((l) => [l.id, l.tipas === 'data' ? '2026-12-01' : l.tipas === 'suma' ? '850' : l.tipas === 'pasirinkimas' ? l.variantai![0]!.id : l.pvz ?? l.etikete]));
      const t = kaipTekstas(uzpildyk(dok, r, p.atsakymai, p.pabaigosId, d.teiginiai, siandien()));
      if (matyti.has(t)) continue;
      matyti.add(t);
      console.log(`\n######## ${s.id} / ${dok.id} [${p.pabaigosId}] ${JSON.stringify(a)}\n${t}`);
    }
  }
}
