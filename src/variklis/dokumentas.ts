import type { Atsakymai, Dokumentas, Laukas, Teiginys } from './tipai.ts';
import { tinka } from './medis.ts';
import { arData, dataZodziais } from './datos.ts';

/** Siuntėjo laukai bendri visiems dokumentams, todėl įvedami vieną kartą. */
export const SIUNTEJAS: Laukas[] = [
  { id: 'vardas', etikete: 'Tavo vardas ir pavardė', pvz: 'Vardenis Pavardenis' },
  { id: 'adresas', etikete: 'Tavo adresas', pvz: 'Gatvės g. 1-2, Miestas' },
  { id: 'telefonas', etikete: 'Tavo telefono numeris', pvz: '+370 600 00000', neprivalomas: true },
  { id: 'pastas', etikete: 'Tavo el. paštas', pvz: 'vardas@pastas.lt', neprivalomas: true },
];

export interface ParuostasDokumentas {
  siuntejas: string[];
  gavejas: string[];
  antraste: string;
  paantraste: string;
  data: string;
  turinys: ({ tipas: 'pastraipa'; tekstas: string } | { tipas: 'sarasas'; eilutes: string[] })[];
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

/** „1234.5“ → „1 234,50 Eur“; netikėtą įrašą palieka tokį, kokį parašė žmogus. */
export function suma(r: string): string {
  const n = Number(r.replace(/[\s\u00a0]|€|eur\.?$/gi, '').replace(',', '.'));
  if (!Number.isFinite(n)) return r;
  const [sveika, cnt] = n.toFixed(2).split('.') as [string, string];
  return `${sveika.replace(/\B(?=(\d{3})+$)/g, '\u00a0')},${cnt}\u00a0Eur`;
}

/**
 * Šablono kalba: `{{laukas}}` – įvesta reikšmė; `{{str:teiginio-id}}` – akto ir straipsnio nuoroda.
 * Nepatikrintas straipsnis į dokumentą nepatenka.
 */
export function uzpildyk(d: Dokumentas, reiksmes: Record<string, string>, atsakymai: Atsakymai, pabaigosId: string,
  teiginiai: Record<string, Teiginys>, siandiena: string): ParuostasDokumentas {
  const laukai = new Map([...SIUNTEJAS, ...d.laukai].map((l) => [l.id, l]));
  /** Data („5 d.“) ar žmogaus sakinys jau baigiasi tašku, tad šablono taškas būtų antras. */
  const t = (tekstas: string) => tekstas.replace(/\s?\{\{([^}]+)\}\}/g, (visas, raktas: string) => {
    const tarpas = /^\s/.test(visas) ? visas[0]! : '';
    if (raktas.startsWith('str:')) {
      const teig = teiginiai[raktas.slice(4)];
      if (!teig) throw new Error(`${d.id}: nėra teiginio „${raktas.slice(4)}“`);
      if (teig.busena === 'nepatikrinta' || !teig.aktas) return '';
      return `${tarpas}(${[teig.aktas, teig.straipsnis].filter(Boolean).join(', ')})`;
    }
    const laukas = laukai.get(raktas);
    if (!laukas) throw new Error(`${d.id}: nėra lauko „${raktas}“`);
    return tarpas + suformatuok(laukas, reiksmes[raktas]);
  }).replace(/(?<!\.)([.!?])\.(?!\.)/g, '$1');
  const turinys: ParuostasDokumentas['turinys'] = [];
  for (const p of d.pastraipos) {
    if (typeof p === 'string') { turinys.push({ tipas: 'pastraipa', tekstas: t(p) }); continue; }
    if (!tinka(p.kai, { ...atsakymai, ...reiksmes }, pabaigosId)) continue;
    if (p.jei && !reiksmes[p.jei]?.trim()) continue;
    if (p.tekstas) turinys.push({ tipas: 'pastraipa', tekstas: t(p.tekstas) });
    if (p.sarasas) turinys.push({ tipas: 'sarasas', eilutes: p.sarasas.map(t) });
  }
  const yra = (id: string) => reiksmes[id]?.trim();
  return {
    siuntejas: [yra('vardas') ?? TUSCIA, yra('adresas') ?? TUSCIA,
      ...[yra('telefonas') && `Tel. ${yra('telefonas')}`, yra('pastas') && `El. paštas ${yra('pastas')}`].filter((x): x is string => !!x)],
    gavejas: d.gavejas.map(t), antraste: d.antraste, paantraste: t(d.paantraste), data: dataZodziais(siandiena),
    turinys, priedai: (d.priedai ?? []).map(t), parasas: yra('vardas') ?? TUSCIA,
  };
}

/** Kurių privalomų laukų dar trūksta. */
export const trukstami = (d: Dokumentas, reiksmes: Record<string, string>) =>
  [...SIUNTEJAS, ...d.laukai].filter((l) => !l.neprivalomas && !reiksmes[l.id]?.trim());

export function kaipTekstas(p: ParuostasDokumentas): string {
  return [
    p.siuntejas.join('\n'), p.gavejas.join('\n'), `${p.antraste}\n${p.paantraste}\n${p.data}`,
    ...p.turinys.map((b) => (b.tipas === 'pastraipa' ? b.tekstas : b.eilutes.map((e, i) => `${i + 1}. ${e}`).join('\n'))),
    ...(p.priedai.length ? [`PRIDEDAMA:\n${p.priedai.map((e, i) => `${i + 1}. ${e}`).join('\n')}`] : []),
    p.parasas,
  ].join('\n\n');
}
