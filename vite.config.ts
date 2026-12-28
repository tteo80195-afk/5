import { createHash } from 'node:crypto';
import { defineConfig, type Plugin } from 'vitest/config';
import preact from '@preact/preset-vite';
import { APLANKAS, ikelkDuomenis } from './irankiai/duomenys.ts';

/** `virtual:duomenys` – patikrinti ir sujungti YAML failai. */
function duomenys(): Plugin {
  const V = 'virtual:duomenys', R = '\0' + V;
  return {
    name: 'duomenys',
    resolveId: (id) => (id === V ? R : undefined),
    load(id) {
      if (id !== R) return;
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(ikelkDuomenis()))})`;
    },
    configureServer(s) {
      s.watcher.add(APLANKAS);
      s.watcher.on('change', (f) => {
        const m = s.moduleGraph.getModuleById(R);
        if (f.startsWith(APLANKAS) && m) { s.moduleGraph.invalidateModule(m); s.ws.send({ type: 'full-reload' }); }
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

export default defineConfig({
  base: './',
  plugins: [preact(), duomenys(), darbasBeInterneto()],
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  test: { include: ['testai/**/*.test.ts'], testTimeout: 30_000 },
});
