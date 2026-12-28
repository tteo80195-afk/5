import type { Atsakymai, Dokumentas, Duomenys, Kada, SalyginisTekstas, Situacija, Teiginys, Telefonas, TerminoAprasas, Veiksmas } from './tipai.ts';
import { pabaiga, tinka } from './medis.ts';
import { arRodytiData, skaiciuokTermina, trukmeZodziais, type TerminoRezultatas } from './terminai.ts';
import { arData } from './datos.ts';

export interface PlanoTerminas {
  aprasas: TerminoAprasas;
  teiginys: Teiginys;
  /**
   * data – suskaičiuota (visada su patikros žyma);
   * be_datos – terminas žinomas, bet žmogus nenurodė datos;
   * nepatikrinta – termino neturime teisės rodyti kaip tikro.
   */
  tipas: 'data' | 'be_datos' | 'nepatikrinta';
  rezultatas?: TerminoRezultatas;
  nuo?: string;
}

export interface Planas {
  situacija: Situacija;
  pabaigosId: string;
  antraste: string;
  santrauka: string;
  pavojus?: string;
  veiksmai: Record<Kada, Veiksmas[]>;
  terminai: PlanoTerminas[];
  dokumentai: Dokumentas[];
  telefonai: Telefonas[];
  klaidos: SalyginisTekstas[];
  teisininkas: SalyginisTekstas[];
  /** Visi plane panaudoti teiginiai – šaltinių sąrašui. */
  teiginiai: Teiginys[];
}

const NUORODA = /\{t:([a-z0-9-]+)\}/g;

/** `{t:id}` → „per 1 mėnesį“; jei nepatikrinta – jokio skaičiaus. */
export function irasykTerminus(tekstas: string, teiginiai: Record<string, Teiginys>): string {
  return tekstas.replace(NUORODA, (_, id: string) => {
    const t = teiginiai[id];
    if (!t) throw new Error(`Nėra teiginio „${id}“`);
    return arRodytiData(t) ? `per ${trukmeZodziais(t.terminas!)}` : 'kuo greičiau (tikslaus termino nepatikrinome)';
  });
}

export const teiginiaiTekste = (tekstas: string) => [...tekstas.matchAll(NUORODA)].map((m) => m[1]!);

/** `atsakyta` – diena, kai žmogus atsakė. Ne šiandiena: antraip išsaugoto plano terminas kasdien slinktų pirmyn. */
export function sudarykPlana(s: Situacija, atsakymai: Atsakymai, d: Duomenys, atsakyta: string): Planas | undefined {
  const p = pabaiga(s, atsakymai);
  if (!p) return undefined;
  const ar = <T extends { kai?: Veiksmas['kai'] }>(x: T) => tinka(x.kai, atsakymai, p.id);
  const panaudoti = new Set<string>();
  const rodyk = (tekstas: string) => {
    teiginiaiTekste(tekstas).forEach((id) => panaudoti.add(id));
    return irasykTerminus(tekstas, d.teiginiai);
  };

  const veiksmai: Planas['veiksmai'] = { dabar: [], siandien: [], savaite: [], veliau: [] };
  for (const v of s.veiksmai.filter(ar)) {
    const nauji = new Set([...(v.teiginiai ?? []), ...[v.tekstas, ...(v.kaip ?? [])].flatMap(teiginiaiTekste)]);
    nauji.forEach((id) => panaudoti.add(id));
    veiksmai[v.kada].push({ ...v, tekstas: rodyk(v.tekstas), kaip: v.kaip?.map(rodyk), teiginiai: [...nauji] });
  }

  const terminai = s.terminai.filter(ar).map((aprasas): PlanoTerminas => {
    const teiginys = d.teiginiai[aprasas.teiginys];
    if (!teiginys) throw new Error(`${s.id}: nėra teiginio „${aprasas.teiginys}“`);
    panaudoti.add(teiginys.id);
    if (!arRodytiData(teiginys)) return { aprasas, teiginys, tipas: 'nepatikrinta' };
    const nuo = aprasas.nuo === 'siandien' ? atsakyta : atsakymai[aprasas.nuo];
    if (!nuo || !arData(nuo)) return { aprasas, teiginys, tipas: 'be_datos' };
    return { aprasas, teiginys, tipas: 'data', nuo, rezultatas: skaiciuokTermina(nuo, teiginys.terminas!, !aprasas.neperkelti) };
  });
  terminai.sort((a, b) => (a.rezultatas?.data ?? '9999').localeCompare(b.rezultatas?.data ?? '9999'));

  const tekstai = (x: SalyginisTekstas[]) => x.filter(ar).map((k) => {
    k.teiginiai?.forEach((id) => panaudoti.add(id));
    return { ...k, tekstas: rodyk(k.tekstas) };
  });
  const klaidos = tekstai(s.klaidos);
  const teisininkas = tekstai(s.teisininkas);

  return {
    situacija: s, pabaigosId: p.id, antraste: p.antraste, santrauka: rodyk(p.santrauka),
    pavojus: s.pavojus && tinka(s.pavojus_kai, atsakymai, p.id) ? s.pavojus : undefined,
    veiksmai, terminai, klaidos, teisininkas,
    dokumentai: s.dokumentai.filter(ar),
    telefonai: s.telefonai.filter(ar),
    teiginiai: [...panaudoti].map((id) => {
      const t = d.teiginiai[id];
      if (!t) throw new Error(`${s.id}: nėra teiginio „${id}“`);
      return t;
    }),
  };
}
