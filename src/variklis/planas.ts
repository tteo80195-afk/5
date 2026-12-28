import type { Atsakymai, Dokumentas, Duomenys, Kada, PlanoBukle, SalyginisTekstas, Situacija, Teiginys, Telefonas, TerminoAprasas, Veiksmas } from './tipai.ts';
import { pabaiga, tinka } from './medis.ts';
import { arRodytiData, likoZodziais, skaiciuokTermina, terminoBukle, trukmeZodziais, type TerminoRezultatas } from './terminai.ts';
import { ankstesneDarboDiena, arData, dataZodziais } from './datos.ts';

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
  /** Saugus terminas praėjo, bet skaičiuojant nuo kitos dienos dar ne. */
  abejotina?: boolean;
}

export interface PlanoVeiksmas extends Veiksmas {
  /** Kodėl veiksmas atsidūrė čia: „Paskutinė diena – šiandien“. */
  pastaba?: string;
}

export interface Planas {
  situacija: Situacija;
  pabaigosId: string;
  bukle: PlanoBukle;
  /** Atsakymai kartu su plano būsena: jų reikia dokumentų sąlygoms. */
  atsakymai: Atsakymai;
  antraste: string;
  santrauka: string;
  pavojus?: string;
  veiksmai: Record<Kada, PlanoVeiksmas[]>;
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

/** Iki kiek likusių dienų veiksmas keliamas į „Dabar pat“ ir į „Šiandien“. */
const DABAR_IKI = 1, SIANDIEN_IKI = 3;

/**
 * `atsakyta` – diena, kai žmogus atsakė. Ne šiandiena: antraip išsaugoto plano terminas kasdien slinktų pirmyn.
 * `dabar` – šiandiena: pagal ją kaskart iš naujo parenkama veiksmų eilė, antraštė ir dokumentų tekstas.
 */
export function sudarykPlana(s: Situacija, isAtsakymu: Atsakymai, d: Duomenys, atsakyta: string, dabar: string = atsakyta): Planas | undefined {
  let atsakymai = isAtsakymu;
  const p = pabaiga(s, atsakymai);
  if (!p) return undefined;
  const ar = <T extends { kai?: Veiksmas['kai'] }>(x: T) => tinka(x.kai, atsakymai, p.id);
  const panaudoti = new Set<string>();
  const rodyk = (tekstas: string) => {
    teiginiaiTekste(tekstas).forEach((id) => panaudoti.add(id));
    return irasykTerminus(tekstas, d.teiginiai);
  };

  const liko = (data: string) => terminoBukle(data, dabar).liko;
  const terminai = s.terminai.filter(ar).map((aprasas): PlanoTerminas => {
    const teiginys = d.teiginiai[aprasas.teiginys];
    if (!teiginys) throw new Error(`${s.id}: nėra teiginio „${aprasas.teiginys}“`);
    panaudoti.add(teiginys.id);
    if (!arRodytiData(teiginys)) return { aprasas, teiginys, tipas: 'nepatikrinta' };
    const nuo = aprasas.nuo === 'siandien' ? atsakyta : atsakymai[aprasas.nuo];
    if (!nuo || !arData(nuo)) return { aprasas, teiginys, tipas: 'be_datos' };
    const iki = (x: string) => skaiciuokTermina(x, teiginys.terminas!, !aprasas.neperkelti);
    const tikras = iki(nuo);
    // Nenukeliamas terminas sekmadienį, o įstaiga nedirba: kviečiame anksčiau, kol ta diena dar neatėjo.
    const anksciau = aprasas.istaigoje && aprasas.neperkelti ? ankstesneDarboDiena(tikras.data) : tikras.data;
    const rezultatas = anksciau < tikras.data && liko(anksciau) >= 0 ? { ...tikras, data: anksciau, anksciau: true } : tikras;
    const kitaDiena = aprasas.atsarga && atsakymai[aprasas.atsarga.nuo];
    const abejotina = liko(rezultatas.data) < 0 && !!kitaDiena && arData(kitaDiena) && liko(iki(kitaDiena).data) >= 0;
    return { aprasas, teiginys, tipas: 'data', nuo, rezultatas, abejotina };
  });
  terminai.sort((a, b) => (a.rezultatas?.data ?? '9999').localeCompare(b.rezultatas?.data ?? '9999'));

  const datuoti = (ids: string[] | undefined) => terminai.filter((t) => t.tipas === 'data' && ids?.includes(t.aprasas.id));

  // Plano būsena: nuo jos priklauso antraštė, veiksmų eilė ir tai, ko prašoma dokumente.
  const pagrindinis = p.terminas?.map((id) => terminai.find((t) => t.aprasas.id === id)).find((t) => t);
  const kitos = p.laukia && tinka(p.laukia.kai, atsakymai, p.id) ? datuoti([p.laukia.terminas].flat()).at(-1) : undefined;
  const laukiamaIki = kitos && liko(kitos.rezultatas!.data) >= 0 ? kitos.rezultatas!.data : undefined;
  const bukle = ((): PlanoBukle => {
    if (laukiamaIki) return 'laukia';
    if (pagrindinis?.tipas !== 'data') return 'nezinoma';
    if (pagrindinis.abejotina) return 'abejotina';
    const b = terminoBukle(pagrindinis.rezultatas!.data, dabar).bukle;
    return b === 'praejo' ? 'praejo' : b === 'yra_laiko' ? 'yra' : 'skubu';
  })();
  atsakymai = { ...atsakymai, bukle };

  const veiksmai: Planas['veiksmai'] = { dabar: [], siandien: [], savaite: [], veliau: [] };
  const skubus: { v: PlanoVeiksmas; kada: Kada }[] = [];
  for (const v of s.veiksmai.filter(ar)) {
    // Terminai jau surikiuoti pagal datą, todėl pirmas yra artimiausias.
    const t = datuoti(v.iki)[0];
    const n = t && liko(t.rezultatas!.data);
    const tekstas = n !== undefined && n < 0 && v.praejus ? v.praejus : v.tekstas;
    const nauji = new Set([...(v.teiginiai ?? []), ...[tekstas, ...(v.kaip ?? [])].flatMap(teiginiaiTekste)]);
    nauji.forEach((id) => panaudoti.add(id));
    const x: PlanoVeiksmas = { ...v, tekstas: rodyk(tekstas), kaip: v.kaip?.map(rodyk), teiginiai: [...nauji] };
    if (v.palauk && laukiamaIki) { veiksmai.veliau.push({ ...x, pastaba: `Palauk iki ${dataZodziais(laukiamaIki)}` }); continue; }
    if (t && n! <= SIANDIEN_IKI) {
      x.pastaba = n! >= 0 ? `${likoZodziais(n!)}.` : t.abejotina ? 'Saugus terminas praėjo. Teik šiandien ir paprašyk jį atnaujinti.' : v.praejus ? undefined : `Terminas praėjo. ${t.aprasas.praleidus}`;
      const kada: Kada = n! <= DABAR_IKI || v.kada === 'dabar' ? 'dabar' : 'siandien';
      skubus.push({ v: x, kada });
    } else veiksmai[v.kada].push(x);
  }
  const pavojus = s.pavojus && tinka(s.pavojus_kai, atsakymai, p.id) ? s.pavojus : undefined;
  const eile = new Map(terminai.map((t, i) => [t.aprasas.id, i]));
  const vieta = (v: Veiksmas) => Math.min(...v.iki!.map((id) => eile.get(id) ?? Infinity));
  skubus.sort((a, b) => vieta(a.v) - vieta(b.v));
  for (const kada of ['dabar', 'siandien'] as const) {
    const pirmi = skubus.filter((x) => x.kada === kada).map((x) => x.v);
    // Kai gresia pavojus gyvybei, pirmas lieka 112, o ne terminas.
    veiksmai[kada] = pavojus ? [...veiksmai[kada], ...pirmi] : [...pirmi, ...veiksmai[kada]];
  }

  const antraste = laukiamaIki ? p.laukia!.antraste.replace('{data}', dataZodziais(laukiamaIki))
    : (bukle === 'skubu' || bukle === 'praejo' || bukle === 'abejotina' ? p[bukle] : undefined) ?? p.antraste;
  const santrauka = laukiamaIki ? p.laukia!.santrauka
    : bukle === 'abejotina' ? pagrindinis!.aprasas.atsarga!.tekstas
    : bukle === 'praejo' && p.praejo ? pagrindinis!.aprasas.praleidus
    : p.santrauka;

  const tekstai = (x: SalyginisTekstas[]) => x.filter(ar).map((k) => {
    k.teiginiai?.forEach((id) => panaudoti.add(id));
    return { ...k, tekstas: rodyk(k.tekstas) };
  });
  const klaidos = tekstai(s.klaidos);
  const teisininkas = tekstai(s.teisininkas);

  return {
    situacija: s, pabaigosId: p.id, bukle, atsakymai, antraste, santrauka: rodyk(santrauka), pavojus,
    veiksmai, terminai, klaidos, teisininkas,
    dokumentai: s.dokumentai.filter(ar).map((dok) => ({
      ...dok, laukai: dok.laukai.filter(ar).map((l) => ({ ...l, neprivalomas: typeof l.neprivalomas === 'object' ? tinka(l.neprivalomas, atsakymai, p.id) : l.neprivalomas })),
    })),
    telefonai: s.telefonai.filter(ar),
    teiginiai: [...panaudoti].map((id) => {
      const t = d.teiginiai[id];
      if (!t) throw new Error(`${s.id}: nėra teiginio „${id}“`);
      return t;
    }),
  };
}
