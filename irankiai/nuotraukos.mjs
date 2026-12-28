/** Ekranų nuotraukos peržiūrai: node irankiai/nuotraukos.mjs <aplankas> [filtras] [tamsi]. Reikia veikiančio `npm run preview`. */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const [, , kur = 'nuotraukos', filtras = '', tema = ''] = process.argv;
mkdirSync(kur, { recursive: true });
const U = 'http://localhost:4173/';
const n = await chromium.launch();
const byla = (o) => ({ id: 'x1', sukurta: '2026-12-28', atlikta: [], dokumentai: {}, priminimai: [], ...o });
const BYLOS = {
  atleido: byla({ situacija: 'atleido', atsakymai: { kaip: 'kalte', kada: '2026-12-21', pradzia_darbo: '2021-03-01', apsauga: 'ne', paskutine: '2026-12-30', tikslas: 'gincyti' }, atlikta: ['rastas'], priminimai: [{ id: '1', data: '2027-01-04', tekstas: 'Patikrinti, ar atsakė' }] }),
  sukciai: byla({ id: 'x2', situacija: 'sukciai', atsakymai: { kas: 'ne_as', kada_ne_as: '2026-12-27', bankas_ne_as: 'nesikreipiau' } }),
  kaimynas: byla({ situacija: 'kaimynas', atsakymai: { kas: 'uzliejo', bega: 'ne', is_kur: 'butas', kas_virsuje: 'iranga', uzliejimo_data: '2026-12-26', draustas: 'taip' } }),
  avarija: byla({ situacija: 'eismo-ivykis', atsakymai: { kada: 'vietoje', suzeisti: 'taip' } }),
  mirtis: byla({ situacija: 'mirtis', atsakymai: { kada: 'anksciau', mirties_data: '2026-12-22', rupestis: 'palikimas', skolos: 'nezinau' } }),
  praejo: byla({ situacija: 'atleido', atsakymai: { kaip: 'nera_darbo', kada: '2026-11-20', pradzia_darbo: '2019-05-06', apsauga: 'nestumas,vaikas14,sergu', paskutine: '2026-12-21', tikslas: 'gincyti' } }),
  valia: byla({ situacija: 'atleido', atsakymai: { kaip: 'valia', kada: '2026-11-24', pradzia_darbo: 'nezinau', apsauga: 'vaikas3', paskutine: '2026-12-31', tikslas: 'gincyti' } }),
  gime: byla({ situacija: 'gime', atsakymai: { ar_gime: 'taip', gimimo_data: '2026-12-20', uzregistruotas: 'ne', santuoka: 'ne', kas_tu: 'tetis', darbas: 'taip' } }),
  saskaita: byla({ situacija: 'saskaita', atsakymai: { beda: 'atjunge', parama_a: 'ne' } }),
  bauda: byla({ situacija: 'bauda', atsakymai: { kas: 'valstybe', ka_gavai: 'protokolas', kaip_gavai: 'iteike', protokolo_data: '2026-12-20', kodel_protokolas: 'per_didele' } }),
  laukiu: byla({ situacija: 'eismo-ivykis', atsakymai: { kada: 'veliau', kaltas: 'kitas', ivykio_data: '2026-12-15', draudikas: 'laukiu' } }),
  gincas: byla({ situacija: 'sukciai', atsakymai: { kas: 'pats', kada_pats: '2026-12-01', bankas_pats: 'atsisake', skundo_data: 'nezinau' } }),
  susitarimas: byla({ situacija: 'atleido', atsakymai: { kaip: 'pats', pasirasei: 'susitarima', paskutine_s: '2026-12-22' } }),
  bankrotas: byla({ situacija: 'nesumokejo', atsakymai: { padetis: 'bankrotas', diena_b: '2026-11-10' } }),
  pard_laukia: byla({ situacija: 'pardavejas', atsakymai: { kur: 'internetu', kas_internetu: 'persigalvojau', gavimo_data: '2026-12-20', rasei_atsisakymas: 'taip', rasymo_data: '2026-12-27', atsake: 'tyli' } }),
  pard_kuponas: byla({ situacija: 'pardavejas', atsakymai: { kur: 'internetu', kas_internetu: 'persigalvojau', gavimo_data: '2026-12-01', rasei_atsisakymas: 'taip', rasymo_data: '2026-12-10', atsake: 'kuponas' } }),
  pard_dingo: byla({ situacija: 'pardavejas', atsakymai: { kur: 'parduotuveje', kas_parduotuveje: 'brokas', preke_gauta: '2026-06-01', rasei_brokas: 'taip', rasymo_data: '2026-12-10', atsake: 'dingo' } }),
  pard_brokas: byla({ situacija: 'pardavejas', atsakymai: { kur: 'parduotuveje', kas_parduotuveje: 'brokas', preke_gauta: '2025-06-01', pastebejo_data: '2026-10-01', rasei_brokas: 'ne' } }),
  pard_paslauga: byla({ situacija: 'pardavejas', atsakymai: { kur: 'paslauga', kas_paslauga: 'persigalvojau', sutarties_data: '2026-12-20', rasei_atsisakymas_p: 'ne' } }),
  vairavo: byla({ situacija: 'bauda', atsakymai: { kas: 'valstybe', ka_gavai: 'protokolas', kaip_gavai: 'atsiunte', protokolo_data: '2026-12-01', kodel_protokolas: 'ne_as' } }),
  atjungs: byla({ situacija: 'saskaita', atsakymai: { beda: 'atjungs', ispejimo_data: '2026-12-20', parama: 'taip' } }),
  sekmadienis: byla({ situacija: 'mirtis', atsakymai: { kada: 'anksciau', mirties_data: '2026-12-14', rupestis: 'palikimas', skolos: 'ne' } }),
  netesybos: byla({ situacija: 'nesumokejo', atsakymai: { padetis: 'isejau', diena: '2026-05-31', prasei: 'atsisake' } }),
  atleido_netesybos: byla({ situacija: 'atleido', atsakymai: { kaip: 'nera_darbo', kada: '2026-09-20', pradzia_darbo: '2021-03-01', apsauga: 'ne', paskutine: '2026-10-28', tikslas: 'sutinku' } }),
  neautor: byla({ situacija: 'sukciai', atsakymai: { kas: 'ne_as', kada_ne_as: '2026-12-20', bankas_ne_as: 'atsisake', skundo_data: '2026-12-22' } }),
  toli: byla({ situacija: 'pardavejas', atsakymai: { kur: 'toli' } }),
  depozitas: byla({ situacija: 'depozitas', atsakymai: { issikraustei: 'taip', nuomotojas: 'imone', priezastis: 'zala', rasei: 'taip', reikalavimo_data: '2026-12-15' } }),
  eiga_atsisake: byla({ situacija: 'nesumokejo', atsakymai: { padetis: 'dirbu', kiek: 'maziau2', diena: '2026-12-10', prasei: 'ne', atsakas: 'atsisake', atsakas_data: '2026-12-27' } }),
  eiga_puse: byla({ situacija: 'atleido', atsakymai: { kaip: 'kalte', kada: '2026-12-21', pradzia_darbo: '2021-03-01', apsauga: 'ne', paskutine: '2026-12-30', tikslas: 'gincyti', atsakas: 'puse', atsakas_data: '2026-12-27' } }),
  uz: byla({ situacija: 'bauda', uz: { vardas: 'Vardenė Pavardenė', padejejas: 'Vardenis', padejejo_tel: '+370 600 00000' }, atsakymai: { kas: 'valstybe', ka_gavai: 'protokolas', kaip_gavai: 'iteike', protokolo_data: '2026-12-20', kodel_protokolas: 'per_didele' } }),
  n_skrydis: byla({ situacija: 'skrydis', atsakymai: { kas: 'atsauke', kryptis: 'is_es', atstumas: 'vidutinis', pranese: 'velai' } }),
  n_skrydis2: byla({ situacija: 'skrydis', atsakymai: { kas: 'atsauke', kryptis: 'is_es', atstumas: 'vidutinis', pranese: 'velai', atsakas: 'atsisake', atsakas_data: '2026-12-27' } }),
  n_skyrybos: byla({ situacija: 'skyrybos', atsakymai: { saugu: 'taip', sutariate: 'taip', vaikai: 'taip', metai: 'taip', skyrium: 'ne', kelias: 'susitarti' } }),
  karstas: byla({ situacija: 'saskaita', atsakymai: { beda: 'vanduo', bustas_v: 'daugiabutis', ispejimo_data_v: '2026-12-22' } }),
  sodra_skundas: byla({ situacija: 'gime', atsakymai: { ar_gime: 'taip', gimimo_data: '2026-12-20', uzregistruotas: 'ne', santuoka: 'ne', kas_tu: 'tetis', darbas: 'taip', atsakas: 'sodra', atsakas_data: '2026-12-27' } }),
  skola_laukia: byla({ situacija: 'skola', atsakymai: { irodymas: 'zodziu', diena: 'nesutarta', rasei: 'taip', reikalavimo_data: '2026-12-20' } }),
  n_isl_baime: byla({ situacija: 'islaikymas', atsakymai: { kas: 'negaunu', priteista: 'ne', saugu: 'ne', tevyste_b: 'taip' } }),
  n_med: byla({ situacija: 'islaikymas', atsakymai: { kas: 'negaunu', priteista: 'ne', saugu: 'taip', tevyste: 'taip', mediacija: 'ne' } }),
  n_med_laukia: byla({ situacija: 'islaikymas', atsakymai: { kas: 'negaunu', priteista: 'ne', saugu: 'taip', tevyste: 'taip', mediacija: 'pateikta', mediacijos_data: '2026-12-28' } }),
  n_isakymas: byla({ situacija: 'skola', atsakymai: { irodymas: 'pavedimas', diena: 'praejo', rasei: 'taip', reikalavimo_data: '2026-12-01', vieta: 'taip' } }),
  n_istaiga: byla({ situacija: 'istaiga', atsakymai: { kas: 'savivaldybe', ka: 'atsisake', gauta: '2026-12-21' } }),
  n_isl_sodra: byla({ situacija: 'islaikymas', atsakymai: { kas: 'negaunu', priteista: 'taip', antstolis: 'taip', antstolio_data: '2026-12-10' } }),
  n_islaikymas: byla({ situacija: 'islaikymas', atsakymai: { kas: 'negaunu', priteista: 'ne', saugu: 'taip', tevyste: 'taip', atsakas: 'atsisake', atsakas_data: '2026-12-27' } }),
  n_skola: byla({ situacija: 'skola', atsakymai: { irodymas: 'zodziu', diena: 'nesutarta', rasei: 'ne', atsakas: 'tyli', atsakas_data: '2026-12-20', reikalavimo_data: '2026-12-20' } }),
  n_dokumentai: byla({ situacija: 'dokumentai', atsakymai: { ka: 'pinigine', kaip: 'pavoge', kur: 'lietuvoje' } }),
  n_nedarbas: byla({ situacija: 'nedarbas', atsakymai: { registruota: 'ne', kaip: 'darbdavys', stazas: 'taip', kliutis: 'ne' } }),
  antstolis: byla({ situacija: 'antstolis', atsakymai: { kas: 'saskaita', ar_data: 'nezinau' } }),
};
const ieskok = (t) => ['', [], async (p) => { await p.getByRole('searchbox').fill(t); }];
const ekranai = {
  'krize-gyvybe': ieskok('nebenoriu gyventi'), 'kalba-ru': ieskok('меня уволили'), 'kalba-en-krize': ieskok('my husband hits me'), 'krize-smurtas': ieskok('smurtas namuose'), 'krize-netektis': ieskok('nusizude brolis'),
  'eiga-klausimas': ['#/byla/x1/atsakas', ['atleido']], 'eiga-data': ['#/byla/x1/atsakas', ['atleido'], async (p) => { await p.locator('#atsakas .atsakymai button').first().click(); }],
  'eiga-planas': ['#/byla/x1', ['eiga_atsisake']], 'eiga-derybos': ['#/byla/x1', ['eiga_puse']], 'eiga-dokumentas': ['#/byla/x1/dok/atsakymas-i-pasiulyma', ['eiga_puse']],
  'lapas-uz': ['#/byla/x1/lapas', ['uz']], 'lapas-atleido': ['#/byla/x1/lapas', ['atleido']], 'uz-planas': ['#/byla/x1', ['uz']], 'uz-dokumentas': ['#/byla/x1/dok/paaiskinimas', ['uz']], 'uz-klausimas': ['#/s/gime', [], async (p) => { await p.getByLabel(/Pildau už kitą/).check(); }],
  'atvertas-atleido': ['#/byla/x1', ['atleido'], async (p) => { await p.evaluate(() => document.querySelectorAll('.planas .skyrius > details').forEach((d) => { d.open = true; })); }],
  keli: ['#/s/atleido/3', [], null, { atleido: { atsakymai: { kaip: 'nera_darbo', kada: '2026-12-21', pradzia_darbo: '2020-01-01', apsauga: 'nestumas,sergu' } } }],
  'dokumentas-vvtat': ['#/byla/x1/dok/prasymas-vvtat', ['pard_kuponas']],
  'planas-netesybos': ['#/byla/x1', ['netesybos'], async (p) => { await p.getByLabel(/Vidutinis mėnesio atlyginimas/).fill('2000'); await p.getByLabel('Kiek liko skolingi').fill('1200'); }],
  'planas-atleido-netesybos': ['#/byla/x1', ['atleido_netesybos'], async (p) => { await p.locator('#nt-v').fill('2000'); await p.locator('#nt-s').fill('500'); }],
  'dokumentas-bankui': ['#/byla/x1/dok/pretenzija-bankui', ['neautor']], 'dokumentas-vairavo': ['#/byla/x1/dok/vairavo-kitas', ['vairavo']],
  'dokumentas-praejo': ['#/byla/x1/dok/dgk-prasymas', ['praejo']],
  'dok-isakymas': ['#/byla/x1/dok/duomenys-teismui', ['n_isakymas']], 'paieska-istaiga': ieskok('savivaldybe atsisake kompensacijos'), 'paieska-mires': ieskok('geriau būčiau miręs'), 'istaiga-klausimas': ['#/s/istaiga'], 'paieska-pasas': ieskok('noriu pasidaryt pasa pamečiau'), 'dok-islaikymas': ['#/byla/x1/dok/ieskinys-islaikymui', ['n_islaikymas']], 'dok-skrydis': ['#/byla/x1/dok/skundas-ltsa', ['n_skrydis2']], 'paieska-neturime': ieskok('kaip iškepti kūčiukus'),
  pradzia: [''], paieska: ['', [], async (p) => { await p.getByRole('searchbox').fill('ismete is darbo'); }],
  'pradzia-terminai': ['', ['atleido']], klausimas: ['#/s/atleido'], data: ['#/s/atleido/1', [], null, { atleido: { atsakymai: { kaip: 'kalte' } } }],
  pavojus: ['#/s/sukciai'], planas: ['#/byla/x1', ['atleido']], 'planas-sukciai': ['#/byla/x2', ['sukciai']],
  ...Object.fromEntries(['praejo', 'karstas', 'sodra_skundas', 'skola_laukia', 'valia', 'kaimynas', 'avarija', 'mirtis', 'gime', 'saskaita', 'antstolis', 'bauda', 'n_skrydis', 'n_skrydis2', 'n_skyrybos', 'n_islaikymas', 'n_isl_baime', 'n_isl_sodra', 'n_med', 'n_med_laukia', 'n_isakymas', 'n_istaiga', 'n_skola', 'n_dokumentai', 'n_nedarbas', 'laukiu', 'gincas', 'susitarimas', 'bankrotas', 'toli', 'depozitas', 'pard_laukia', 'pard_kuponas', 'pard_dingo', 'pard_brokas', 'pard_paslauga', 'vairavo', 'atjungs', 'sekmadienis', 'neautor'].map((k) => [`planas-${k}`, ['#/byla/x1', [k]]])),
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
  if (process.env.ATSAKYMAI) await p.getByText('Ką atsakei').click();
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(150);
  const plotis = await p.evaluate(() => document.documentElement.scrollWidth);
  if (plotis > width) console.log(`${vardas} ${width}: slenka į šoną (${plotis})`);
  await p.screenshot({ path: `${kur}/${vardas}-${width}.png`, fullPage: true });
  await c.close();
}));
await n.close();
