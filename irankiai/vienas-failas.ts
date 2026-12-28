/**
 * Visa programa viename HTML faile, kuris atsidaro dukart spustelėjus, be interneto ir be serverio:
 *   npm run vienas-failas            → paleisti/ka-daryti-kai.html
 *   npm run vienas-failas -- <kelias>
 *
 * Iš file:// naršyklė neleidžia nei modulių ar import() iš kitų failų, nei fetch, nei service worker. Todėl visas kodas
 * sudedamas į vieną įterptą <script type="module"> be jokių importų, ekrano šriftas – į CSS, o PDF šriftai – į duomenų blokus, kuriuos skaito ui/dokumentas.tsx.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { build } from 'vite';
import { atspaudas } from './atspaudas.ts';

// Iš testų paleistas procesas paveldi NODE_ENV=test, o failas visada turi būti toks pat kaip žmonėms.
process.env.NODE_ENV = 'production';
const SAKNIS = join(import.meta.dirname, '..');
const kur = resolve(process.argv[2] ?? join(SAKNIS, 'paleisti', 'ka-daryti-kai.html'));
const RIBA = 5_000_000;

const surinkta = await build({
  root: SAKNIS, mode: 'vienas-failas', logLevel: 'warn',
  build: {
    write: false, assetsInlineLimit: () => true, copyPublicDir: false, chunkSizeWarningLimit: 9_000,
    rolldownOptions: { input: join(SAKNIS, 'src/main.tsx'), output: { codeSplitting: false } },
  },
});
const { output } = (Array.isArray(surinkta) ? surinkta[0]! : surinkta) as { output: { type: string; fileName: string; code?: string; source?: string | Uint8Array }[] };
const kodai = output.filter((x) => x.type === 'chunk'), stiliai = output.filter((x) => x.fileName.endsWith('.css'));
if (output.length !== 2 || kodai.length !== 1 || stiliai.length !== 1) throw new Error(`Turėjo likti vienas kodo ir vienas stilių failas, o yra: ${output.map((x) => x.fileName).join(', ')}`);

const b64 = (f: string) => readFileSync(join(SAKNIS, 'public', f)).toString('base64');
/** Tekste ar bibliotekoje pasitaikęs „</script“ arba „<!--“ nutrauktų scenarijų; \r naršyklė pakeistų į \n, ir nebesutaptų sha256. */
const kodas = `\n${kodai[0]!.code!.replace(/\r\n?/g, '\n').replace(/<\/(?=script)/gi, '<\\/').replace(/<!--/g, '\\x3C!--')}\n`;
const stilius = String(stiliai[0]!.source).replace(/<\/(?=style)/gi, '<\\/');
/** Tinklo neprireikia, todėl jis ir uždraustas: leidžiamas tik šis vienas scenarijus. */
const taisykle = `default-src 'none'; script-src 'sha256-${createHash('sha256').update(kodas).digest('base64')}'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; base-uri 'none'; form-action 'none'`;

const pakeisk = (x: string, ka: RegExp, i: string) => { if (!ka.test(x)) throw new Error(`index.html neberasta: ${ka}`); return x.replace(ka, () => i); };
let html = readFileSync(join(SAKNIS, 'index.html'), 'utf8');
html = pakeisk(html, /(?<=http-equiv="Content-Security-Policy" content=")[^"]*/, taisykle);
html = pakeisk(html, /\n *<link rel="manifest"[^>]*>/, '');
html = pakeisk(html, /\n *<link rel="apple-touch-icon"[^>]*>/, '');
html = pakeisk(html, /(?<=<link rel="icon" href=")[^"]*/, `data:image/svg+xml;base64,${b64('ikona.svg')}`);
html = pakeisk(html, /(?=\n *<\/head>)/, `\n    <meta name="atspaudas" content="${atspaudas()}" />\n    <style>${stilius}</style>`);
html = pakeisk(html, /<script type="module" src="\/src\/main.tsx"><\/script>/, `${['Regular', 'Bold'].map((v) => `<script type="text/plain" id="sriftas-${v}">${b64(`sriftai/dokumentas-${v}.ttf`)}</script>`).join('\n    ')}\n    <script type="module">${kodas}</script>`);

const dydis = Buffer.byteLength(html);
if (dydis > RIBA) throw new Error(`Failas per didelis: ${(dydis / 1e6).toFixed(1)} MB, riba ${RIBA / 1e6} MB`);
mkdirSync(dirname(kur), { recursive: true });
writeFileSync(kur, html);
console.log(`${kur}: ${(dydis / 1e6).toFixed(1)} MB`);
