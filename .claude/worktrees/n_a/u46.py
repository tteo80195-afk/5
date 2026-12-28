def sub(p,a,b,n=1):
    t=open(p).read(); assert t.count(a)==n,(p,a,t.count(a)); open(p,'w').write(t.replace(a,b))
D='irankiai/duomenys.ts'; t=open(D).read()
t=t.replace("import type { Duomenys, Grupe,","import type { Duomenys, Grupe,").rstrip('\n')+'''

/** Situacijos dalis: visas jos aprašas ir teiginiai, kuriais ji remiasi. */
export interface Dalis { situacija: Situacija; teiginiai: Record<string, Teiginys> }

/**
 * Pirmam ekranui užtenka situacijų pavadinimų ir paieškos žodžių, todėl visa kita atskiriama į dalis.
 * Bendroje dalyje lieka teiginiai, kuriuos mini pats kodas arba nemini jokia situacija.
 */
export function padalink(d: Duomenys): { bendra: Duomenys; dalys: Record<string, Dalis> } {
  const kodas = readdirSync(KODAS, { recursive: true, encoding: 'utf8' }).filter((f) => /\\.tsx?$/.test(f)).map((f) => readFileSync(join(KODAS, f), 'utf8')).join('\\n');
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
'''
t=t.replace("/** Tvarka paieškoje","const KODAS = join(import.meta.dirname, '..', 'src');\n/** Tvarka paieškoje")
open(D,'w').write(t)
V='vite.config.ts'; t=open(V).read()
a=t.index("/** `virtual:duomenys`"); b=t.index("    configureServer(s)")
t=t[:a]+'''/** `virtual:duomenys` – patikrinti YAML failai: bendra dalis pirmam ekranui ir po vieną `virtual:situacija/<id>` kiekvienai situacijai. */
function duomenys(): Plugin {
  const V = 'virtual:duomenys', R = '\\0' + V, S = 'virtual:situacija/';
  const json = (x: unknown) => `JSON.parse(${JSON.stringify(JSON.stringify(x))})`;
  let padalinta: ReturnType<typeof padalink> | undefined;
  const imk = () => padalinta ??= padalink(ikelkDuomenis());
  return {
    name: 'duomenys',
    buildStart() { padalinta = undefined; },
    resolveId: (id) => (id === V || id.startsWith(S) ? '\\0' + id : undefined),
    load(id) {
      if (id === R) return `export default ${json(imk().bendra)};export const dalys={${Object.keys(imk().dalys).map((k) => `${JSON.stringify(k)}:()=>import(${JSON.stringify(S + k)})`).join()}}`;
      if (id.startsWith('\\0' + S)) return `export default ${json(imk().dalys[id.slice(S.length + 1)])}`;
    },
'''+t[b:]
t=t.replace("""        const m = s.moduleGraph.getModuleById(R);
        if (f.startsWith(APLANKAS) && m) { s.moduleGraph.invalidateModule(m); s.ws.send({ type: 'full-reload' }); }""","""        if (!f.startsWith(APLANKAS)) return;
        padalinta = undefined;
        for (const [id, m] of s.moduleGraph.idToModuleMap) if (id === R || id.startsWith('\\0' + S)) s.moduleGraph.invalidateModule(m);
        s.ws.send({ type: 'full-reload' });""")
t=t.replace("import { APLANKAS, ikelkDuomenis }","import { APLANKAS, ikelkDuomenis, padalink }").replace("chunkSizeWarningLimit: 900","chunkSizeWarningLimit: 500")
open(V,'w').write(t)
open('src/duomenys.d.ts','w').write('''/** Bendra dalis pirmam ekranui. Kitos dalys įkeliamos per `src/dalys.ts`. */
declare module 'virtual:duomenys' {
  type Tipai = typeof import('./variklis/tipai.ts');
  const d: import('./variklis/tipai.ts').Duomenys;
  export default d;
  export const dalys: Record<string, () => Promise<{ default: { situacija: import('./variklis/tipai.ts').Situacija; teiginiai: import('./variklis/tipai.ts').Duomenys['teiginiai'] } }>>;
}
'''.replace("  type Tipai = typeof import('./variklis/tipai.ts');\n",""))
open('src/dalys.ts','w').write('''/** Situacijų aprašai atkeliauja dalimis: pirmam ekranui jų nereikia, o lėtame telefone visi kartu ilgai krautųsi. */
import duomenys, { dalys } from 'virtual:duomenys';

const ikeltos = new Set<string>();
const kraunamos = new Map<string, Promise<void>>();
export const visosDalys = Object.keys(dalys);
/** Nežinoma situacija (sena byla) dalies neturi, todėl jos nelaukiame. */
export const truksta = (ids: string[]) => [...new Set(ids)].filter((id) => dalys[id] && !ikeltos.has(id));

function ikelk(id: string): Promise<void> {
  let p = kraunamos.get(id);
  if (!p) {
    p = dalys[id]!().then(({ default: d }) => {
      // Papildome tuos pačius objektus: juos jau naudoja paieška.
      Object.assign(duomenys.situacijos.find((s) => s.id === id)!, d.situacija);
      Object.assign(duomenys.teiginiai, d.teiginiai);
      ikeltos.add(id);
    }).finally(() => kraunamos.delete(id));
    kraunamos.set(id, p);
  }
  return p;
}
export const ikelkDalis = (ids: string[]) => Promise.all(truksta(ids).map(ikelk)).then(() => undefined);

/** Ramiai, po vieną, parsiunčia likusias situacijas, kad planas atsidarytų iškart ir be interneto. */
export async function ikelkLikusias() {
  for (const id of truksta(visosDalys)) {
    await new Promise<void>((r) => { if ('requestIdleCallback' in window) requestIdleCallback(() => r(), { timeout: 2000 }); else setTimeout(r, 200); });
    try { await ikelk(id); } catch { return; /* nėra ryšio: dalis atkeliaus tada, kai jos prireiks */ }
  }
}
''')
M='src/main.tsx'
sub(M,"if (import.meta.env.PROD","""const tyliai = () => setTimeout(() => void ikelkLikusias(), 1500);
if (document.readyState === 'complete') tyliai(); else addEventListener('load', tyliai);

if (import.meta.env.PROD""")
sub(M,"import { gauk }","import { ikelkLikusias } from './dalys.ts';\nimport { gauk }")
A='src/ui/apie.tsx'
sub(A,"const visi = Object.values(duomenys.teiginiai);\nconst kiek = (b: Busena) => visi.filter((t) => t.busena === b).length;\n\nexport function Saltiniu() {\n","export function Saltiniu() {\n  const visi = Object.values(duomenys.teiginiai);\n  const kiek = (b: Busena) => visi.filter((t) => t.busena === b).length;\n")
P='src/ui/programa.tsx'
sub(P,"function Ekranas({ k }","""/** Kurių situacijų aprašų reikia šiam ekranui. */
function reikia([a, b]: string[], bylos: Byla[]): string[] {
  if (a === 's' && b) return [b];
  if (a === 'byla') return bylos.filter((x) => x.id === b).map((x) => x.situacija);
  if (a === 'saltiniai') return visosDalys;
  return !a || a === 'bylos' ? bylos.map((x) => x.situacija) : [];
}

/** Palaukia, kol atkeliaus ekranui reikalingos dalys. Be ryšio pradžia vis tiek atsidaro: 112 ir pagalbos numeriai svarbiausi. */
function Laukia({ k }: { k: string[] }) {
  const { bylos } = useBusena();
  const ids = truksta(reikia(k, bylos)), raktas = ids.join();
  const [klaida, setKlaida] = useState(false);
  const [, perpiesk] = useState({});
  useEffect(() => {
    if (!raktas) return;
    let gyvas = true;
    ikelkDalis(raktas.split(',')).then(() => gyvas && perpiesk({}), () => gyvas && setKlaida(true));
    return () => { gyvas = false; };
  }, [raktas]);
  if (!raktas || (klaida && !k.length)) return <Ekranas k={k} />;
  if (klaida) return (
    <div class="siauras">
      <Antraste pavadinimas="Nepavyko įkelti">Šio plano įkelti nepavyko</Antraste>
      <p>Greičiausiai dingo internetas. Tavo duomenys neištrinti. Kai ryšys atsiras, bandyk dar kartą.</p>
      <button type="button" class="mygtukas" onClick={() => location.reload()}>Bandyti dar kartą</button>
    </div>
  );
  return <p class="kraunama" role="status">Kraunama...</p>;
}

function Ekranas({ k }""")
sub(P,"<Apsauga key={k.join('/')}><Ekranas k={k} /></Apsauga>","<Apsauga key={k.join('/')}><Laukia k={k} /></Apsauga>")
sub(P,"import { arSaugo, useBusena } from '../saugykla.ts';","import { ikelkDalis, truksta, visosDalys } from '../dalys.ts';\nimport { arSaugo, useBusena, type Byla } from '../saugykla.ts';")
C='src/stilius.css'
sub(C,"/* Klausimai */","/* Žodis pasirodo tik tada, kai tikrai tenka laukti. */\n.kraunama { animation: pasirodyk 0s .4s both; }\n@keyframes pasirodyk { from { opacity: 0; } }\n\n/* Klausimai */")
