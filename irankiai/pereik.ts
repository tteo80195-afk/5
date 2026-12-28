// Pereina situaciją tekstu, be naršyklės: node irankiai/pereik.ts <situacija> [klausimas=atsakymas ...] [siandien=2026-12-28] [rastas=<dokumento id> laukas:<id>=<reikšmė> ...]
// Parodo, kas dabar matoma ekrane: klausimą su atsakymais arba planą, bylos eigos klausimą ir raštą.
import { kaipTekstas, SIUNTEJAS, uzpildyk } from '../src/variklis/dokumentas.ts';
import { eik } from '../src/variklis/medis.ts';
import { pirmiDarbai, sudarykPlana } from '../src/variklis/planas.ts';
import { ikelkDuomenis } from './duomenys.ts';

const [id, ...like] = process.argv.slice(2);
const d = ikelkDuomenis(), s = d.situacijos.find((x) => x.id === id);
if (!s) { console.log(`Situacijos: ${d.situacijos.map((x) => x.id).join(', ')}`); process.exit(1); }
const visi = Object.fromEntries(like.map((x) => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }));
const { siandien = '2026-12-28', rastas, ...kiti } = visi;
const atsakymai = Object.fromEntries(Object.entries(kiti).filter(([k]) => !k.startsWith('laukas:')));
const laukai = Object.fromEntries(Object.entries(kiti).filter(([k]) => k.startsWith('laukas:')).map(([k, v]) => [k.slice(7), v]));
const { dabar } = eik(s, atsakymai);
if (dabar.tipas === 'klausimas') {
  const k = s.klausimai[dabar.id]!;
  console.log(`KLAUSIMAS [${dabar.id}]: ${k.klausimas}${k.pagalba ? `\n  (${k.pagalba})` : ''}`);
  if (k.tipas === 'data') console.log('  data MMMM-MM-DD arba nezinau');
  for (const a of k.atsakymai ?? []) console.log(`  ${dabar.id}=${a.id}  ${a.tekstas}${a.paaiskinimas ? ` (${a.paaiskinimas})` : ''}`);
  process.exit(0);
}
const p = sudarykPlana(s, atsakymai, d, siandien, siandien);
console.log(`PLANAS [${p.pabaigosId}, ${p.bukle}]\n# ${p.antraste}\n${p.santrauka}${p.pavojus ? `\n!! ${p.pavojus}` : ''}\n`);
const pirmi = pirmiDarbai(p, []), darbai = Object.values(p.veiksmai).flat();
const rodyk = (v: (typeof darbai)[number]) => console.log(`- ${v.tekstas}${v.pastaba ? ` [${v.pastaba}]` : ''}${v.kur ? ` {kur: ${d.institucijos[v.kur]?.pavadinimas ?? v.kur}}` : ''}${v.dokumentas ? ` {raštas: ${v.dokumentas}}` : ''}${(v.kaip ?? []).map((x) => `\n    · ${x}`).join('')}`);
console.log('PRADĖK NUO ŠIŲ TRIJŲ'); pirmi.forEach((x) => rodyk(darbai.find((v) => v.id === x)!));
console.log('KITI DARBAI'); darbai.filter((v) => !pirmi.includes(v.id)).forEach(rodyk);
console.log('TERMINAI'); for (const t of p.terminai) console.log(`- ${t.aprasas.pavadinimas}: ${t.rezultatas?.data ?? t.tipas}`);
console.log(`KLAIDOS\n${p.klaidos.map((x) => `- ${x.tekstas}`).join('\n')}\nTEISININKO REIKIA, JEI\n${p.teisininkas.map((x) => `- ${x.tekstas}`).join('\n')}`);
console.log(`RAŠTAI (rastas=<id>): ${p.dokumentai.map((x) => `${x.id} „${x.pavadinimas}“`).join('; ')}`);
const e = p.padetis.eiga, raktas = `atsakas${p.padetis.zingsniai.length ? p.padetis.zingsniai.length + 1 : ''}`;
if (e) { console.log(`\nKAI GRĮŠI: ${e.klausimas}`); for (const a of e.atsakymai) console.log(`  ${raktas}=${a.id} ${raktas}_data=<data>  ${a.tekstas}  (${a.diena})`); } else console.log('\nKAI GRĮŠI: klausimo nebėra (kelio pabaiga)');
if (rastas) {
  const x = p.dokumentai.find((y) => y.id === rastas);
  if (!x) throw new Error(`Šiame plane rašto „${rastas}“ nėra`);
  const pvz = Object.fromEntries([...SIUNTEJAS, ...x.laukai].map((l) => [l.id, (l.is && p.atsakymai[l.is]) ?? (l.tipas === 'data' ? '2026-12-20' : l.tipas === 'suma' ? '850' : l.tipas === 'pasirinkimas' ? l.variantai![0]!.id : l.pvz ?? l.etikete)]));
  console.log(`\n===== RAŠTAS ${x.pavadinimas} =====\nLAUKAI (keisk: laukas:<id>=...): ${x.laukai.map((l) => `${l.id}${l.neprivalomas ? '?' : ''}${l.variantai ? `(${l.variantai.map((v) => v.id).join('|')})` : ''}`).join(', ')}\n`);
  console.log(kaipTekstas(uzpildyk(x, { ...pvz, ...laukai }, p.atsakymai, p.pabaigosId, d.teiginiai, siandien)));
  console.log(`KAIP PATEIKTI\n${x.kaip_pateikti.map((y) => `- ${typeof y === 'string' ? y : y.tekstas}`).join('\n')}`);
}
