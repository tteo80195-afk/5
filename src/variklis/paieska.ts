import type { Kalba, KitaTema, Situacija } from './tipai.ts';

/** Mažosios raidės, be nosinių ir varnelių, tik raidės ir skaičiai. */
export const paprastink = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9а-яієґ]+/g, ' ').trim();

const GALUNES = /(?:iausia|iausi|uosius|iuose|uose|iams|iais|iant|damas|dama|ias|iai|iui|iau|iuo|ius|ams|ais|ant|yje|ime|oje|eje|ate|ote|ite|ti|as|is|ys|us|es|os|ai|ei|ui|io|iu|ia|ie|au|uo|am|om|em|im|a|e|i|o|u|y)$/;
const KIRILICOS_GALUNES = /(?:ами|ями|ого|его|ому|ему|ыми|ими|ение|ения|ания|ание|ться|ают|уют|ить|ать|ять|ити|ати|ил[аио]?|ал[аио]?|ял[аио]?|ои|ыи|ии|ая|яя|ое|ее|ые|ие|іи|ов|ев|ів|ам|ям|ах|ях|ом|ем|ют|ут|ит|ет|ть|а|я|о|е|и|ы|у|ю|ь|і|є)$/;
const saknis = (z: string) => {
  const s = z.replace(GALUNES, '').replace(KIRILICOS_GALUNES, '');
  return s.length >= 3 ? s : z;
};
const NESVARBUS = new Set('ir is as man mane mano ka kai kaip kad su be ar del nuo iki per po uz ant pas tai jis ji jie bet nes jau dar cia tik buvo yra esu reikia daryti noriu gal the savo labai kur меня мне мене мені мои моя мое моі мі нас вас я он она він вона не нет ні на в с з за и и і та у от від по до из із что що как як это это mnie mi moj moja moje nie na w z za i sie sa jest do od po co jak my me i the a an is was are to of for in on at with and not no it he she did does has have'.split(' '));

const UZPILDAS = new Set('noriu noreciau galiu galima turiu gauti gavau rytoj siandien vakar kada kiek kuris kokia koks'.split(' '));
/** Damerau-Levenshtein atstumas, nutraukiamas viršijus ribą. */
export function atstumas(a: string, b: string, riba: number): number {
  if (Math.abs(a.length - b.length) > riba) return riba + 1;
  let p2: number[] = [], p1 = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const d = [i];
    for (let j = 1; j <= b.length; j++) {
      const k = a[i - 1] === b[j - 1] ? 0 : 1;
      d[j] = Math.min(p1[j]! + 1, d[j - 1]! + 1, p1[j - 1]! + k);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[j] = Math.min(d[j]!, p2[j - 2]! + 1);
    }
    if (Math.min(...d) > riba) return riba + 1;
    [p2, p1] = [p1, d];
  }
  return p1[b.length]!;
}

/** 0–1: kiek užklausos žodis atitinka žinomą žodį. */
function panasumas(q: string, z: string): number {
  if (q === z) return 1;
  const sq = saknis(q), sz = saknis(z);
  if (sq === sz) return 0.95;
  const trumpas = Math.min(sq.length, sz.length);
  if (trumpas >= 4 && (sq.startsWith(sz) || sz.startsWith(sq))) return 0.8;
  if (q.length >= 3 && z.startsWith(q)) return 0.75;
  if (trumpas < 4 || (trumpas < 5 && /[а-я]/.test(sq))) return 0;
  const riba = trumpas >= 7 ? 2 : 1;
  const d = atstumas(sq, sz, riba);
  return d <= riba ? 0.8 - d * 0.15 : 0;
}

interface Irasas { zodziai: Map<string, number>; frazes: { f: string; z: string[] }[]; raktai: string[][] }
/** Bet kas, ką galima rasti: situacija arba tema, kuriai plano neturime. */
interface Tema { id: string; paieska: string[]; raktai?: string[] | undefined; pavadinimas?: string; trumpai?: string }

/** „Tėtis girtas“, „mama atsisakė mokėti“: šeimos žodis dar nereiškia mirties. Be mirties ar palikimo žodžio to plano nerodome. */
const SEIMA = /\b(mam|motin|tev[aoui]|tevel|tet(is|i|e|a|uk)|teci|brol|ses(e|uo|er|ut|yt)|vyr(as|o|ui|a|u|ai)\b|zmon(a|os|ai|u)\b|mociut|bobut|senel|diduk|vaik|dukr|sun(us|aus|ui|u|el)|dede|anuk|uosv|anyt|pusbrol|pusseser|patev|pamot|krikst|seim|gimin|sutuokt|sugyvent)/;
const MIRTIES = /\b(nu)?mir(e|es|us\w*|si\w*|t(?!in)\w*|st\w*|s|siu)\b|\bzuv(o|us\w*)\b|\bnegyv(as|a|i)\b|\bne(be)?turiu (mam|tec|tev)|\b(pa)?laidoj|\blaidot|\bpaveld|\bpalikim|\btestament|\bvelion|\bkapin|\bkap[aou]\b|\bnotar|\bnasl|\bkremav|\burn[aou]\b|\bkarst|\bne(be)?tek(au|om|ome|o)\b|\bne(be)?ra gyv|\b(jau |nebe)nebera\b|\bnebera\b|\banapil|\buzmerke akis|\buzgeso|\b(paliko|liko) (\w+ )?(skol|but|nam[ao]s?\b|turt|zem|sod)|\b(skol|but|nam|turt|zem|santaup|pinig|saskait|dalyb)\w* po (\w+ )?(mamos|tevo|tecio|tevu|vyro|zmonos|brolio|sesers|mociutes|senel\w*)\b/;
const MIRTIES_ZODZIAI = ['mire', 'mirus', 'mires', 'numire', 'mirtis', 'mirties', 'laidotuves', 'palikimas', 'paveldejimas'];
const GYVUNAS = /\b(suo|suni|suns|sunes|suniuk\w*|sunyt\w*|kat(e|es|ei|yte|ytes|in\w*)|kaciuk\w*|papug\w*|triusi\w*|ziurken\w*|arkl\w*|zirg\w*|karve\w*|gyvun\w*|augintin\w*|zuvyt\w*)\b/;
const ZMOGUS = /\b(mama|motina|tetis|tevas|tete|brolis|sese|sesuo|vyras|zmona|mociute|senelis|senele|sunus|dukra|vaikas|dede|teta|uosv\w+|anyta|kaimynas|draug(as|e)|zmogus|artimas\w*|velion\w*|\w+ mirt(is|ies)|laidotuv\w*|testament\w*|paveld\w*)\b/;
const apieMirti = (uzklausa: string) => {
  const t = paprastink(uzklausa);
  if (GYVUNAS.test(t) && (!ZMOGUS.test(t) || /\b(mirtis|laidotuves) (\w+ )?(suns|kates|katino)\b|\b(suns|kates|katino|gyvuno) (mirtis|laidotuves)\b/.test(t))) return false;
  // „Netekau darbo“ neturi rodyti laidotuvių, nors „netekau brolio“ – turi.
  if (/\b(netek\w*|nebetur\w*|nebera) (\w+ )?(darb|pajam|alg|pinig|but)/.test(t) && !/\b(nu)?mir[eusti]|\bpaveld|\bpalikim|\blaidot/.test(t)) return false;
  return !SEIMA.test(t) || MIRTIES.test(t) || t.split(' ').some((z) => z.length >= 4 && MIRTIES_ZODZIAI.some((m) => z[0] === m[0] && atstumas(z, m, 1) <= 1));
};

export interface Rastas { situacija: Situacija; balai: number }
export interface Atsakymas { rasta: Rastas[]; kitaTema?: KitaTema }

/** Kiek užklausa turi sutapti su žinoma fraze (0–1), kad tikėtume, jog tai ta tema. Išmatuota su testų sakiniais. */
const RIBA = 0.65, SILPNA = 0.35;
/** Ilgame sakinyje daug pašalinių žodžių, todėl frazė sutampa silpnai. Tada pakanka, kad tema surinktų daug balų ir aiškiai lenktų visas kitas. */
const DAUG = 5, LENKIA = 1.55;
const zodziai = (t: string) => [...new Set(paprastink(t).split(' ').filter((z) => z.length > 1 && !NESVARBUS.has(z) && !UZPILDAS.has(z)))];

function sukurkVertinima<T extends Tema>(temos: T[]) {
  const irasai: Irasas[] = temos.map((t) => {
    const zod = new Map<string, number>();
    const dek = (x: string, svoris: number) => { for (const z of zodziai(x)) zod.set(z, Math.max(zod.get(z) ?? 0, svoris)); };
    dek(t.pavadinimas ?? '', 1.2); dek(t.trumpai ?? '', 0.5); t.paieska.forEach((f) => dek(f, 1));
    return { zodziai: zod, frazes: [t.pavadinimas ?? '', ...t.paieska].filter(Boolean).map((f) => ({ f: paprastink(f), z: zodziai(f) })), raktai: (t.raktai ?? []).map(zodziai) };
  });
  /** Žodis, esantis daugelyje temų („pinigai“), sveria mažiau. Nežinomas žodis sveria daugiausia: jis rodo kitą temą. */
  const svoriai = new Map<string, number>();
  const kur = new Map<string, Set<number>>();
  irasai.forEach((i, n) => i.frazes.forEach((f) => f.z.forEach((z) => kur.set(saknis(z), (kur.get(saknis(z)) ?? new Set()).add(n)))));
  const svoris = (z: string) => {
    let w = svoriai.get(z);
    if (w === undefined) svoriai.set(z, w = Math.log(1 + temos.length / Math.max(1, kur.get(saknis(z))?.size ?? 1)));
    return w;
  };
  return (uzklausa: string) => {
    const visa = paprastink(uzklausa), q = zodziai(uzklausa);
    if (visa.length < 2) return [];
    return irasai.map((i, n) => {
      let balai = 0;
      for (const z of q) {
        let ger = 0;
        for (const [zinomas, s] of i.zodziai) { const p = panasumas(z, zinomas); if (p > 0) ger = Math.max(ger, p * s * svoris(zinomas)); }
        balai += ger;
      }
      const pazodziui = visa.length >= 4 && i.frazes.some(({ f }) => f.includes(visa) || (f.length >= 5 && ` ${visa} `.includes(` ${f} `)));
      if (pazodziui) balai += 2;
      let tikrumas = i.frazes.some(({ f }) => f === visa) ? 1 : pazodziui ? 0.85 : 0;
      for (const { z } of i.frazes) {
        let sutampa = 0, visoQ = 0, visoF = 0;
        for (const a of q) {
          let p = 0, w = svoris(a);
          for (const b of z) { const x = panasumas(a, b); if (x > p) { p = x; w = svoris(b); } }
          sutampa += p * w; visoQ += w;
        }
        for (const b of z) visoF += svoris(b);
        if (visoQ && visoF) tikrumas = Math.max(tikrumas, sutampa / Math.sqrt(visoQ * visoF));
      }
      const yra = (r: string) => q.some((a) => { const p = panasumas(a, r); return p >= 0.95 || (p >= 0.6 && Math.min(a.length, r.length) >= 7 && Math.abs(a.length - r.length) <= 2); });
      if (i.raktai.some((r) => r.length > 0 && r.every(yra))) tikrumas = Math.max(tikrumas, RIBA);
      return { tema: temos[n]!, balai, tikrumas };
    });
  };
}

/** Geriau pasakyti „neturime“, nei pasimetusiam žmogui parodyti ne tą situaciją. */
export function sukurkPaieska(situacijos: Situacija[], kitosTemos: KitaTema[] = [], riba = RIBA, lietuviskai = true): (uzklausa: string) => Atsakymas {
  const vertink = sukurkVertinima<Situacija | KitaTema>([...situacijos, ...kitosTemos]);
  const musu = new Set<unknown>(situacijos);
  return (uzklausa) => {
    const beMirties = lietuviskai && !apieMirti(uzklausa);
    const visi = vertink(uzklausa).filter((r) => !(beMirties && r.tema.id === 'mirtis')).map((r) => ({ ...r, gryni: r.balai, balai: r.balai * (0.5 + r.tikrumas) })).sort((a, b) => b.balai - a.balai);
    const [pirmas] = visi;
    if (pirmas && musu.has(pirmas.tema) && pirmas.gryni >= DAUG && pirmas.gryni >= LENKIA * Math.max(0, ...visi.filter((r) => r !== pirmas).map((r) => r.gryni))) pirmas.tikrumas = Math.max(pirmas.tikrumas, riba);
    const savi = visi.filter((r) => musu.has(r.tema)), kiti = visi.filter((r) => !musu.has(r.tema));
    const kita = kiti.sort((a, b) => b.tikrumas - a.tikrumas || b.balai - a.balai)[0];
    const kitaTema = kita && kita.tikrumas >= SILPNA ? (kita.tema as KitaTema) : undefined;
    const tikri = savi.filter((r) => r.tikrumas >= riba);
    const geriausias = Math.max(0, ...tikri.map((r) => r.tikrumas));
    if (!tikri.length || (kita && kita.tikrumas > geriausias && kita.tikrumas >= riba)) return { rasta: [], ...(kitaTema && { kitaTema }) };
    const max = tikri[0]!.balai;
    const rodyti = savi.filter((r) => r.tikrumas >= SILPNA && r.balai >= max * 0.25 && r.balai <= max);
    return { rasta: rodyti.map((r) => ({ situacija: r.tema as Situacija, balai: r.balai })) };
  };
}

export interface KitaKalba { kalba: Kalba; rasta: Rastas[] }

/** Ieško ir rusiškai, ukrainietiškai, lenkiškai, angliškai. Lietuviška paieška turi pirmenybę, jei tinka taip pat gerai. */
export function sukurkKalbuPaieska(situacijos: Situacija[], kalbos: Kalba[]): (uzklausa: string, lietuviskai: Rastas[]) => KitaKalba | undefined {
  const tikros = new Map(situacijos.map((s) => [s.id, s]));
  const ieskikliai = kalbos.map((kalba) => ({
    kalba, ieskok: sukurkPaieska(situacijos.map((s) => ({ ...s, pavadinimas: kalba.situacijos[s.id]![0]!, trumpai: '', raktai: [], paieska: kalba.situacijos[s.id]! })), [], 0.45, false),
  }));
  return (uzklausa, lietuviskai) => {
    const mazosios = uzklausa.toLowerCase();
    const kirilica = /[а-яёіїєґ]/.test(mazosios);
    const tinkamos = ieskikliai.filter(({ kalba }) => (kirilica ? (/[іїєґ]/.test(mazosios) ? kalba.id === 'uk' : /[ыэъё]/.test(mazosios) ? kalba.id === 'ru' : kalba.id === 'ru' || kalba.id === 'uk') : kalba.id === 'pl' || kalba.id === 'en'));
    let ger: KitaKalba | undefined;
    for (const { kalba, ieskok } of tinkamos) {
      const rasta = ieskok(uzklausa).rasta.map((r) => ({ ...r, situacija: tikros.get(r.situacija.id)! }));
      if (rasta[0] && rasta[0].balai > (ger?.rasta[0]!.balai ?? 0)) ger = { kalba, rasta };
    }
    return ger && ger.rasta[0]!.balai > (lietuviskai[0]?.balai ?? 0) * 1.15 ? ger : undefined;
  };
}
