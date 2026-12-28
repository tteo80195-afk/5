import { createHash } from 'node:crypto';
import { defineConfig, type Plugin } from 'vitest/config';
import preact from '@preact/preset-vite';
import { APLANKAS, ikelkDuomenis, padalink } from './irankiai/duomenys.ts';

/** `virtual:duomenys` – patikrinti YAML failai: bendra dalis pirmam ekranui ir po vieną `virtual:situacija/<id>` kiekvienai situacijai. */
function duomenys(): Plugin {
  const V = 'virtual:duomenys', R = '\0' + V, S = 'virtual:situacija/';
  const json = (x: unknown) => `JSON.parse(${JSON.stringify(JSON.stringify(x))})`;
  let padalinta: ReturnType<typeof padalink> | undefined;
  const imk = () => padalinta ??= padalink(ikelkDuomenis());
  return {
    name: 'duomenys',
    buildStart() { padalinta = undefined; },
    resolveId: (id) => (id === V || id.startsWith(S) ? '\0' + id : undefined),
    load(id) {
      if (id === R) return `export default ${json(imk().bendra)};export const dalys={${Object.keys(imk().dalys).map((k) => `${JSON.stringify(k)}:()=>import(${JSON.stringify(S + k)})`).join()}}`;
      if (id.startsWith('\0' + S)) return `export default ${json(imk().dalys[id.slice(S.length + 1)])}`;
    },
    configureServer(s) {
      s.watcher.add(APLANKAS);
      s.watcher.on('change', (f) => {
        if (!f.startsWith(APLANKAS)) return;
        padalinta = undefined;
        for (const [id, m] of s.moduleGraph.idToModuleMap) if (id === R || id.startsWith('\0' + S)) s.moduleGraph.invalidateModule(m);
        s.ws.send({ type: 'full-reload' });
      });
    },
  };
}

/**
 * Service worker su visų surinktų failų sąrašu: po pirmo atidarymo programėlė veikia be interneto.
 * Nauja versija laukia, kol uždaromi seni langai (be skipWaiting), kad atidarytam planui nedingtų jo PDF ir Word dalys.
 */
function darbasBeInterneto(): Plugin {
  return {
    name: 'sw',
    apply: 'build',
    generateBundle(_, ryšulys) {
      const viesi = ['./', 'manifest.webmanifest', 'ikona.svg', 'ikona-192.png', 'ikona-512.png', 'ikona-maskable.png', 'sriftai/dokumentas-Regular.ttf', 'sriftai/dokumentas-Bold.ttf'];
      const failai = Object.keys(ryšulys).filter((f) => f !== 'index.html');
      const turinys = Object.values(ryšulys).map((x) => (x.type === 'chunk' ? x.code : x.source)).join('');
      const versija = createHash('sha256').update(turinys).digest('hex').slice(0, 12);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: `const V='kdk-${versija}';const F=${JSON.stringify([...viesi, ...failai])};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('kdk-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
if(r.mode==='navigate'){e.respondWith(fetch(r).catch(()=>caches.match('./',{ignoreVary:true})));return}
e.respondWith(caches.match(r,{ignoreSearch:true,ignoreVary:true}).then(a=>a||fetch(r)))});` });
    },
  };
}

/**
 * Tiesiogiai atvertas klausimas (#/s/atleido) laukia dviejų failų: programos ir situacijos dalies. Kad antrasis neprasidėtų
 * tik pirmajam pasileidus, mažas scenarijus puslapio viršuje jį užsako iškart. Saugumo taisyklė leidžia tik šį scenarijų (sha256).
 */
function klausimasIsAnksto(): Plugin {
  return {
    name: 'klausimas-is-anksto',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        const failai = Object.fromEntries(Object.values(bundle ?? {}).flatMap((x) => {
          const id = x.type === 'chunk' && x.facadeModuleId?.match(/^\0virtual:situacija\/(.+)$/)?.[1];
          return id ? [[id, x.fileName]] : [];
        }));
        const kodas = `{const f=${JSON.stringify(failai)}[/^#\\/s\\/([\\w-]+)/.exec(location.hash)?.[1]];if(f){const l=document.createElement('link');l.rel='modulepreload';l.href='./'+f;document.head.append(l)}}`;
        const raktas = createHash('sha256').update(kodas).digest('base64');
        return html.replace("default-src 'self';", () => `default-src 'self'; script-src 'self' 'sha256-${raktas}';`)
          .replace('<script type="module"', (x) => `<script>${kodas}</script>\n    ${x}`);
      },
    },
  };
}

/** `--mode vienas-failas` naudoja irankiai/vienas-failas.ts: ten atskirų failų nėra, todėl nėra nei ko užsakyti, nei ko laikyti be interneto. */
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [preact(), duomenys(), ...(mode === 'vienas-failas' ? [] : [darbasBeInterneto(), klausimasIsAnksto()])],
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  test: { include: ['testai/**/*.test.ts'], testTimeout: 120_000 },
}));
