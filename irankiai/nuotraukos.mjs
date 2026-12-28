/** Ekranų nuotraukos peržiūrai: node irankiai/nuotraukos.mjs <aplankas> [filtras] [tamsi]. Reikia veikiančio `npm run preview`. */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const [, , kur = 'nuotraukos', filtras = '', tema = ''] = process.argv;
mkdirSync(kur, { recursive: true });
const U = 'http://localhost:4173/';
const n = await chromium.launch();
const byla = (o) => ({ id: 'x1', sukurta: '2026-12-28', atlikta: [], dokumentai: {}, priminimai: [], ...o });
const BYLOS = {
  atleido: byla({ situacija: 'atleido', atsakymai: { kaip: 'kalte', kada: '2026-12-21', apsauga: 'ne', paskutine: '2026-12-30', tikslas: 'gincyti' }, atlikta: ['rastas'], priminimai: [{ id: '1', data: '2027-01-04', tekstas: 'Patikrinti, ar atsakė' }] }),
  sukciai: byla({ id: 'x2', situacija: 'sukciai', atsakymai: { kas: 'ne_as', kada_ne_as: '2026-12-27', bankas_ne_as: 'nesikreipiau' } }),
  kaimynas: byla({ situacija: 'kaimynas', atsakymai: { kas: 'uzliejo', is_kur: 'butas', uzliejimo_data: '2026-12-26', draustas: 'taip' } }),
  avarija: byla({ situacija: 'eismo-ivykis', atsakymai: { kada: 'vietoje', suzeisti: 'taip' } }),
  mirtis: byla({ situacija: 'mirtis', atsakymai: { kada: 'anksciau', mirties_data: '2026-12-22', rupestis: 'palikimas', skolos: 'nezinau' } }),
  gime: byla({ situacija: 'gime', atsakymai: { ar_gime: 'taip', gimimo_data: '2026-12-20', santuoka: 'ne', kas_tu: 'tetis', darbas: 'taip' } }),
  saskaita: byla({ situacija: 'saskaita', atsakymai: { beda: 'atjungs', ispejimo_data: '2026-12-23' } }),
  antstolis: byla({ situacija: 'antstolis', atsakymai: { kas: 'saskaita', ar_data: 'nezinau' } }),
};
const ekranai = {
  pradzia: [''], paieska: ['', [], async (p) => { await p.getByRole('searchbox').fill('ismete is darbo'); }],
  'pradzia-terminai': ['', ['atleido']], klausimas: ['#/s/atleido'], data: ['#/s/atleido/1', [], null, { atleido: { atsakymai: { kaip: 'kalte' } } }],
  pavojus: ['#/s/sukciai'], planas: ['#/byla/x1', ['atleido']], 'planas-sukciai': ['#/byla/x2', ['sukciai']],
  ...Object.fromEntries(['kaimynas', 'avarija', 'mirtis', 'gime', 'saskaita', 'antstolis'].map((k) => [`planas-${k}`, ['#/byla/x1', [k]]])),
  'dokumentas-antstolis': ['#/byla/x1/dok/skundas', ['antstolis']],
  dokumentas: ['#/byla/x1/dok/dgk-prasymas', ['atleido']], bylos: ['#/bylos', ['atleido', 'sukciai']], pagalba: ['#/pagalba'], saltiniai: ['#/saltiniai'], nustatymai: ['#/nustatymai'],
};
const darbai = Object.entries(ekranai).filter(([v]) => v.includes(filtras)).flatMap(([v, e]) => [[390, 844], [1440, 900]].map((d) => [v, e, d]));
await Promise.all(darbai.map(async ([vardas, [hash, b = [], veiksmas, juodrasciai = {}], [width, height]]) => {
  const c = await n.newContext({ viewport: { width, height }, locale: 'lt-LT', timezoneId: 'Europe/Vilnius', serviceWorkers: 'block' });
  const p = await c.newPage();
  p.on('pageerror', (e) => console.log(vardas, 'KLAIDA', e.message));
  p.on('console', (m) => m.type() === 'error' && console.log(vardas, m.text()));
  await p.addInitScript((x) => localStorage.setItem('ka-daryti-kai:1', x), JSON.stringify({ bylos: b.map((k) => BYLOS[k]), juodrasciai, siuntejas: { vardas: 'Vardenė Pavardenytė' }, nustatymai: { tema: tema || 'sviesi', tekstas: 'iprastas' } }));
  await p.goto(U + hash);
  await veiksmas?.(p);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(150);
  const plotis = await p.evaluate(() => document.documentElement.scrollWidth);
  if (plotis > width) console.log(`${vardas} ${width}: slenka į šoną (${plotis})`);
  await p.screenshot({ path: `${kur}/${vardas}-${width}.png`, fullPage: true });
  await c.close();
}));
await n.close();
