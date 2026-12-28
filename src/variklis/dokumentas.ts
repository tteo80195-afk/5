import type { Byla } from './kopija.ts';
import type { Atsakymai, Dokumentas, Laukas, Salyga, Teiginys } from './tipai.ts';
import { arSiuntimoDiena, NEZINAU, tinka, type Padetis } from './medis.ts';
import { arData, dataZodziais, pridekMenesiu } from './datos.ts';

/** Siuntėjo laukai bendri visiems dokumentams, todėl įvedami vieną kartą. */
export const SIUNTEJAS: Laukas[] = [
  { id: 'vardas', etikete: 'Tavo vardas ir pavardė', pvz: 'Vardenis Pavardenis' },
  { id: 'adresas', etikete: 'Tavo adresas', pvz: 'Gatvės g. 1-2, Miestas' },
  { id: 'telefonas', etikete: 'Tavo telefono numeris', pvz: '+370 600 00000', neprivalomas: true },
  { id: 'pastas', etikete: 'Tavo el. paštas', pvz: 'vardas@pastas.lt', neprivalomas: true },
];

/** Kurių siuntėjo duomenų reikia šiam raštui. */
export const siuntejoLaukai = (d: Dokumentas) => SIUNTEJAS.filter((l) => d.slepti !== true || l.id === 'vardas');

export interface ParuostasDokumentas {
  siuntejas: string[];
  gavejas: string[];
  antraste: string;
  paantraste: string;
  data: string;
  turinys: ({ tipas: 'pastraipa'; tekstas: string } | { tipas: 'skyrius'; tekstas: string } | { tipas: 'sarasas'; eilutes: string[] })[];
  priedai: string[];
  parasas: string;
}

export const TUSCIA = '____________';

export function suformatuok(laukas: Laukas, reiksme: string | undefined): string {
  const r = reiksme?.trim();
  if (!r) return TUSCIA;
  if (laukas.tipas === 'data') return arData(r) ? dataZodziais(r) : r;
  if (laukas.tipas === 'suma') return suma(r);
  if (laukas.tipas === 'pasirinkimas') return laukas.variantai?.find((v) => v.id === r)?.tekstas ?? r;
  return r;
}

/** „Darbo kodeksas“, „220 str. 2 d.“ → „Darbo kodekso 220 straipsnio 2 dalis“; neįprastą įrašą palieka sutrumpintą. */
export function aktoNuoroda(aktas: string, straipsnis?: string | null): string {
  if (!straipsnis) return aktas;
  const kilm = aktas.replace(/ \([A-ZĄČĘĖĮŠŲŪŽ]+\)$/, '').replace(/kodeksas$/, 'kodekso').replace(/^Civilinis /, 'Civilinio ').replace(/įstatymas$/, 'įstatymo').replace(/aprašas$/, 'aprašo').replace(/taisyklės$/, 'taisyklių');
  const dalys = straipsnis.split('; ').map((x) => {
    const m = /^([\d.()–]+) str\.(?: (\d+(?:(?:–| ir )\d+)?) d\.)?(?: (\d+) p\.)?$/.exec(x);
    if (!m) return undefined;
    const [, str, d, p] = m;
    return p && d ? `${str} straipsnio ${d} dalies ${p} punktas` : d ? `${str} straipsnio ${d} ${/\D/.test(d) ? 'dalys' : 'dalis'}` : p ? `${str} straipsnio ${p} punktas` : `${str} ${str!.includes('–') ? 'straipsniai' : 'straipsnis'}`;
  });
  return kilm === aktas || dalys.includes(undefined) ? `${aktas}, ${straipsnis}` : `${kilm} ${dalys.join(' ir ')}`;
}

/** „1234.5“ → „1 234,50 Eur“; netikėtą įrašą palieka tokį, kokį parašė žmogus. */
export function suma(r: string): string {
  const n = Number(r.replace(/[\s\u00a0]|€|eur\.?$/gi, '').replace(',', '.'));
  if (!Number.isFinite(n)) return r;
  const [sveika, cnt] = n.toFixed(2).split('.') as [string, string];
  return `${sveika.replace(/\B(?=(\d{3})+$)/g, '\u00a0')},${cnt}\u00a0Eur`;
}

/**
 * Šablono kalba: `{{laukas}}` – įvesta reikšmė; `{{str:teiginio-id}}` – akto ir straipsnio nuoroda.
 * `{{x36:laukas}}` – mėnesio suma, padauginta iš 36 mėnesių.
 * `{{ne_anksciau:nuo:iki:36}}` – diena `nuo`, bet ne anksčiau kaip 36 mėnesiai iki dienos `iki`.
 * Nepatikrintas straipsnis į dokumentą nepatenka.
 */
export function uzpildyk(d: Dokumentas, reiksmes: Record<string, string>, atsakymai: Atsakymai, pabaigosId: string,
  teiginiai: Record<string, Teiginys>, siandiena: string): ParuostasDokumentas {
  const laukai = new Map([...SIUNTEJAS, ...d.laukai].map((l) => [l.id, l]));
  /** Data („5 d.“) ar žmogaus sakinys jau baigiasi tašku, tad šablono taškas būtų antras. */
  const t = (tekstas: string) => tekstas.replace(/\s?\{\{([^}]+)\}\}/g, (visas, raktas: string, vieta: number) => {
    const tarpas = /^\s/.test(visas) ? visas[0]! : '';
    if (raktas.startsWith('str:')) {
      const teig = teiginiai[raktas.slice(4)];
      if (!teig) throw new Error(`${d.id}: nėra teiginio „${raktas.slice(4)}“`);
      if (teig.busena === 'nepatikrinta' || !teig.aktas) return '';
      return `${tarpas}(${aktoNuoroda(teig.aktas, teig.straipsnis)})`;
    }
    if (raktas.startsWith('f:')) {
      const f = atsakymai[raktas];
      if (!f) throw new Error(`${d.id}: nesuskaičiuota „${raktas}“`);
      return tarpas + f;
    }
    if (raktas.startsWith('x36:')) {
      const n = Number(suma(reiksmes[raktas.slice(4)]?.trim() ?? '').replace(/[^\d,]/g, '').replace(',', '.'));
      return tarpas + (n ? suma(String(Math.round(n * 3600) / 100)) : TUSCIA);
    }
    if (raktas.startsWith('ne_anksciau:')) {
      const [, nuo, iki, men] = raktas.split(':').map((x, i) => (i === 1 || i === 2 ? reiksmes[x]?.trim() ?? '' : x)) as [string, string, string, string];
      if (!arData(nuo) || !arData(iki)) return tarpas + TUSCIA;
      const riba = pridekMenesiu(iki, -Number(men));
      return tarpas + dataZodziais(nuo > riba ? nuo : riba);
    }
    const laukas = laukai.get(raktas);
    if (!laukas) throw new Error(`${d.id}: nėra lauko „${raktas}“`);
    const r = suformatuok(laukas, reiksmes[raktas]);
    // Žmogus sakinio gale tašką dažnai pamiršta.
    const galas = laukas.tipas === 'ilgas' && r !== TUSCIA && /^(\s|$)/.test(tekstas.slice(vieta + visas.length)) && !/[.!?…:;]$/.test(r);
    return tarpas + r + (galas ? '.' : '');
  }).replace(/(?<!\.)([.!?])\.(?!\.)/g, '$1');
  // Lauko šiam planui gali nebūti (pvz., pavėlavimo priežasties, kol terminas nepraėjo), nors reikšmė anksčiau įrašyta.
  // Laukas gali vadintis kaip klausimas („nuomotojas“ – ir vardas, ir „žmogus ar įmonė“), todėl sąlygose lemia atsakymas.
  const rodyti = (x: { kai?: Salyga; jei?: string }) =>
    tinka(x.kai, { ...reiksmes, ...atsakymai }, pabaigosId) && (!x.jei || (laukai.has(x.jei) && !!reiksmes[x.jei]?.trim()));
  const turinys: ParuostasDokumentas['turinys'] = [];
  for (const p of d.pastraipos) {
    if (typeof p === 'string') { turinys.push({ tipas: 'pastraipa', tekstas: t(p) }); continue; }
    if (!rodyti(p)) continue;
    if (p.skyrius) turinys.push({ tipas: 'skyrius', tekstas: p.skyrius });
    if (p.tekstas) turinys.push({ tipas: 'pastraipa', tekstas: t(p.tekstas) });
    if (p.sarasas) turinys.push({ tipas: 'sarasas', eilutes: p.sarasas.filter((e) => typeof e === 'string' || rodyti(e)).map((e) => t(typeof e === 'string' ? e : e.tekstas)) });
  }
  const yra = (id: string) => reiksmes[id]?.trim();
  const slepti = typeof d.slepti === 'object' ? tinka(d.slepti, atsakymai, pabaigosId) : d.slepti;
  return {
    siuntejas: [`${d.siuntejo_vaidmuo ? `${d.siuntejo_vaidmuo}: ` : ''}${yra('vardas') ?? TUSCIA}`,
      ...(laukai.has('asmens_kodas') ? [`Asmens kodas arba gimimo data: ${yra('asmens_kodas') ?? TUSCIA}`] : []),
      ...(slepti ? ['Adresas ir telefonas teismui pateikiami atskirai'] : []),
      ...(slepti ? [] : [`${d.siuntejo_vaidmuo ? 'Adresas: ' : ''}${yra('adresas') ?? TUSCIA}`]),
      ...slepti ? [] : [yra('telefonas') && `Tel. ${yra('telefonas')}`, yra('pastas') && `El. paštas ${yra('pastas')}`].filter((x): x is string => !!x)],
    gavejas: d.gavejas.filter((e) => typeof e === 'string' || rodyti(e)).map((e) => t(typeof e === 'string' ? e : e.tekstas)), antraste: d.antraste, paantraste: t(d.paantraste), data: dataZodziais(siandiena),
    // Skyrius be nė vienos eilutės (niekas nepažymėta) dokumente atrodytų kaip klaida.
    turinys: turinys.filter((b, i) => b.tipas !== 'skyrius' || (turinys[i + 1] && turinys[i + 1]!.tipas !== 'skyrius')), priedai: (d.priedai ?? []).filter((e) => typeof e === 'string' || rodyti(e)).map((e) => t(typeof e === 'string' ? e : e.tekstas)), parasas: yra('vardas') ?? TUSCIA,
  };
}

/** Kurių privalomų laukų dar trūksta. */
export const trukstami = (d: Dokumentas, reiksmes: Record<string, string>) =>
  [...siuntejoLaukai(d), ...d.laukai].filter((l) => (!l.neprivalomas || d.butini?.includes(l.id)) && !reiksmes[l.id]?.trim());

export function kaipTekstas(p: ParuostasDokumentas): string {
  return [
    p.siuntejas.join('\n'), p.gavejas.join('\n'), `${p.antraste}\n${p.paantraste}\n${p.data}`,
    ...p.turinys.map((b) => (b.tipas === 'skyrius' ? b.tekstas.toUpperCase() : b.tipas === 'pastraipa' ? b.tekstas : b.eilutes.map((e, i) => `${i + 1}. ${e}`).join('\n'))),
    ...(p.priedai.length ? [`PRIDEDAMA:\n${p.priedai.map((e, i) => `${i + 1}. ${e}`).join('\n')}`] : []),
    p.parasas,
  ].join('\n\n');
}

/** Laukai, kurie toje pačioje byloje visuose raštuose reiškia tą patį, nors klausiama kiek kitais žodžiais. */
const KARTOJASI = new Set(['darbdavys', 'darbdavio_kodas', 'darbdavio_adresas', 'pareigos', 'pardavejas', 'nuomotojas', 'nuomotojo_adresas', 'imone', 'bankas', 'draudikas', 'antstolis', 'kreditorius', 'istaiga', 'savivaldybe', 'kam',
  'suma', 'saskaita', 'butas', 'sutartis', 'preke', 'pirkau', 'problema', 'numeris', 'auto', 'uz_ka', 'byla', 'kodas', 'skola', 'ka_atsake', 'kodel_nesutinku', 'pradzia', 'aplinkybes', 'bylos_nr', 'mano_auto', 'kitas_auto', 'vieta',
  'oro_linija', 'skolininkas', 'kitas', 'iskelei', 'paslauga', 'gavejas', 'eiga', 'zala', 'kas_nutiko', 'rysys']);
/** Tas pats klausimas kiekviename rašte turi naują atsakymą. */
const NAUJAS = new Set(['iki', 'nuo', 'prasau', 'sprendimas', 'atsakas_data']);

/** Kas jau parašyta kitame šios bylos rašte arba atsakyta klausimuose, antrą kartą nerašoma. */
export function perkelti(d: Dokumentas, visi: Dokumentas[], irasyta: Record<string, Record<string, string>>, p: Padetis): Record<string, string> {
  const kiti = visi.filter((x) => x.id !== d.id);
  // „Kada išsiuntei pirmą raštą“ žmogus jau pasakė, kai grįžo ir atsakė, kad kita pusė tyli.
  const siusta = p.zingsniai.find((z) => arSiuntimoDiena(z) && z.diena !== NEZINAU)?.diena;
  return Object.fromEntries(d.laukai.flatMap((l) => {
    const isKito = (x: Dokumentas) => {
      const y = x.laukai.find((y) => y.id === l.id);
      return y && y.tipas === l.tipas && !l.nesaugoti && !NAUJAS.has(l.id) && (KARTOJASI.has(l.id) || y.etikete === l.etikete) ? irasyta[x.id]?.[l.id] : undefined;
    };
    const a = [l.is ?? []].flat().map((id) => p.atsakymai[id]).find((x) => x && x !== NEZINAU)
      ?? kiti.map(isKito).find((x) => x?.trim())
      ?? (l.id === 'pirmas_rastas' ? siusta : undefined)
      ?? (l.id === 'suma' ? dalimis(kiti, irasyta) : undefined);
    return a ? [[l.id, a]] : [];
  }));
}

/** Visos rašto reikšmės: perkeltos iš kitos bylos, iš kitų šios bylos raštų, įrašytos čia ir paties žmogaus duomenys. */
export const rastoReiksmes = (d: Dokumentas, visi: Dokumentas[], b: Pick<Byla, 'dokumentai' | 'perkelta'>, p: Padetis, zmogus: Record<string, string>): Record<string, string> => ({
  ...Object.fromEntries(Object.entries(b.perkelta?.laukai ?? {}).filter(([id]) => d.laukai.some((l) => l.id === id && !l.nesaugoti))),
  ...perkelti(d, visi, b.dokumentai, p), ...b.dokumentai[d.id], ...zmogus,
});

/** Skrydžio prašyme suma surašyta dalimis, o vėlesni raštai prašo visos. */
function dalimis(kiti: Dokumentas[], irasyta: Record<string, Record<string, string>>): string | undefined {
  const x = kiti.find((y) => y.laukai.some((l) => l.id === 'bilietas') && irasyta[y.id]);
  const sumos = x ? ['kompensacija', 'bilietas', 'islaidos'].map((id) => Number((irasyta[x.id]![id] ?? '').replace(/[\s\u00a0€]/g, '').replace(',', '.'))) : [];
  const viso = sumos.reduce((a, b) => a + b, 0);
  return viso > 0 ? String(Math.round(viso * 100) / 100).replace('.', ',') : undefined;
}

/** Data rašte, kuri negali būti tiesa: laukimo diena praeityje arba įvykis ateityje. */
export function datosKlaida(l: Laukas, reiksme: string | undefined, dabar: string): string | undefined {
  if (l.tipas !== 'data' || !reiksme || !arData(reiksme)) return undefined;
  if (/^Iki (kurios dienos|kada) (lauk|grąžins|prašai)/.test(l.etikete)) return reiksme < dabar ? 'Ši diena jau praėjo. Parink vėlesnę.' : undefined;
  if (/^Kada (?!.*(turėtų|išsikraustysi))|^(Skrydžio|Mokėjimo|Nutarimo|Protokolo|Dokumento|Santuokos|Mirties) d|gimimo data$/.test(l.etikete)) return reiksme > dabar ? 'Ši diena dar neatėjo. Patikrink datą.' : undefined;
  return undefined;
}
