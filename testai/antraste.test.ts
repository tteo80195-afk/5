import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { pridekDienu } from '../src/variklis/datos.ts';
import { visiKeliai } from '../src/variklis/medis.ts';
import { pirmiDarbai, sudarykPlana, type Planas } from '../src/variklis/planas.ts';
import type { Situacija } from '../src/variklis/tipai.ts';

/**
 * Žmogus perskaito antraštę ir daro pirmą darbą. Jei jie liepia skirtingus dalykus, jis nežino, kuo tikėti.
 * Neatitikimas taisomas duomenyse: prie antraštės įrašoma `pirmas: <veiksmo id>`.
 */
const d = ikelkDuomenis();
const DABAR = '2026-12-28';

const saknys = (t: string) => new Set((t.toLowerCase().match(/[a-ząčęėįšųūž]{5,}/g) ?? []).map((z) => z.slice(0, 5)));
/** Žodžiai, kurie yra beveik kiekviename sakinyje ir nieko neįrodo. */
const TUSTI = new Set(['šiand', 'dabar', 'pirma', 'pirmi', 'kitas', 'kuria', 'todėl', 'laika', 'nėra', 'turi', 'reiki', 'pagal', 'prieš']);

/**
 * Pirmas antraštės liepimas: „Skambink bankui ir raštu prašyk...“ → „Skambink bankui“.
 * Klausimai („Tyli?“) ir draudimai („Neskubėk“) praleidžiami; jei liepimo nėra, lieka visa antraštė.
 */
export function pirmasLiepimas(antraste: string): string {
  const dalys = antraste.split(/(?<=[?.!:])\s+|,\s+(?:tada |bet |o |ir )?|\s+(?:ir|bet)\s+|\s+tada\s+/).filter((x) => x && !x.endsWith('?'));
  const liepia = (x: string) => /(^|\s)(?!ne)(?!tik\s|kiek\s)[a-ząčęėįšųūž]{3,}(k|kis|kite|kitės)(?=$|[\s.,:!])/i.test(x);
  return dalys.find(liepia) ?? antraste;
}

/** Kodėl pirmas darbas neatitinka antraštės; `undefined` – atitinka. */
export function neatitikimas(p: Planas): string | undefined {
  const v = Object.values(p.veiksmai).flat().find((x) => x.id === pirmiDarbai(p, [])[0])!;
  const liepia = pirmasLiepimas(p.antraste);
  if (/palauk(?=\s|$)/i.test(liepia)) return /palauk|pasitikrin|patikrin|paklausk/i.test(v.tekstas) ? undefined : 'antraštė liepia laukti';
  if (/skambink/i.test(liepia) && !v.telefonas && !v.kur) return 'antraštė liepia skambinti';
  if (/(^|\s)(pa)?rašyk|raštu|raštą|skundą|skųskis|(^|\s)(pateik|kreipkis|pareikalauk|reikalauk)/i.test(liepia) && !v.dokumentas) return 'antraštė liepia rašyti';
  if (p.pirmas) return p.pirmas === v.id ? undefined : `duomenyse pirmas „${p.pirmas}“`;
  const zodziai = saknys(v.tekstas);
  return [...saknys(liepia)].some((x) => !TUSTI.has(x) && zodziai.has(x)) ? undefined : 'nėra bendro žodžio';
}

/** Tie patys keliai šviežiai, senokai, kai pagrindinis terminas tuoj baigsis ir kai jau praėjo. */
function planai(s: Situacija): Planas[] {
  const r = new Map<string, Planas>();
  const imk = (p: Planas) => { const k = [p.pabaigosId, p.antraste, pirmiDarbai(p, [])[0]].join('|'); if (!r.has(k)) r.set(k, p); };
  for (const data of ['2026-12-27', '2026-12-01', '2026-06-01', '2027-01-15']) {
    const matyti = new Set<string>();
    for (const a of visiKeliai(s, data)) {
      const p = sudarykPlana(s, a, d, DABAR, DABAR)!;
      imk(p);
      const t = p.terminai.find((x) => x.tipas === 'data' && p.padetis.pabaiga.terminas?.includes(x.aprasas.id));
      const raktas = JSON.stringify([p.pabaigosId, p.padetis.zingsniai.at(-1)?.atsakas.id, t?.rezultatas?.data, Object.values(p.veiksmai).flat().map((v) => v.id)]);
      if (!t || matyti.has(raktas)) continue;
      matyti.add(raktas);
      for (const liko of [2, 0, -1]) imk(sudarykPlana(s, a, d, DABAR, pridekDienu(t.rezultatas!.data, -liko))!);
    }
  }
  return [...r.values()];
}

const poros: string[] = [];
describe('antraštės veiksmas yra pirmas darbas', () => {
  it.each(d.situacijos.map((s) => [s.id, s] as const))('%s', (id, s) => {
    const blogai = planai(s).flatMap((p) => {
      const v = Object.values(p.veiksmai).flat().find((x) => x.id === pirmiDarbai(p, [])[0])!;
      const kodel = neatitikimas(p);
      const eilute = `${id}/${p.pabaigosId} [${p.bukle}${p.padetis.zingsniai.length ? `, po „${p.padetis.zingsniai.at(-1)!.atsakas.id}“` : ''}] „${p.antraste}“ → ${v.id}${v.dokumentas ? ' (raštas)' : ''}${v.telefonas ? ' (tel.)' : ''}: ${v.tekstas}`;
      poros.push(`${kodel ? '!! ' : p.pirmas ? '=  ' : '   '}${eilute}`);
      return kodel ? [`${kodel}: ${eilute}`] : [];
    });
    if (process.env.POROS) writeFileSync(process.env.POROS, poros.join('\n'));
    expect(blogai).toEqual([]);
  }, 90_000);
});

it('atlikus pirmą darbą, rodomas kitas, o ne tas pats', () => {
  for (const s of d.situacijos) for (const a of visiKeliai(s, '2026-12-27')) {
    const p = sudarykPlana(s, a, d, DABAR, DABAR)!, [pirmas] = pirmiDarbai(p, []);
    if (Object.values(p.veiksmai).flat().length < 2) continue;
    const kitas = pirmiDarbai(p, [pirmas!])[0];
    expect(kitas, `${s.id}/${p.pabaigosId}`).toBeTruthy();
    expect(kitas, `${s.id}/${p.pabaigosId}`).not.toBe(pirmas);
  }
}, 60_000);

it('darbdavys nesumokėjo: pirmas žingsnis yra laiškas darbdaviui', () => {
  const s = d.situacijos.find((x) => x.id === 'nesumokejo')!;
  const p = sudarykPlana(s, { padetis: 'dirbu', kiek: 'maziau2', diena: '2026-12-10', prasei: 'ne' }, d, DABAR, DABAR)!;
  const v = Object.values(p.veiksmai).flat().find((x) => x.id === pirmiDarbai(p, [])[0])!;
  expect(p.antraste).toBe('Šiandien paprašyk pinigų raštu');
  expect([v.id, !!v.dokumentas]).toEqual(['prasymas', true]);
});
