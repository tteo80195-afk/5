import type { Atsakymai, Dokumentas, Duomenys, Irodymas, Kada, PlanoBukle, SalyginisTekstas, Situacija, Teiginys, Telefonas, TerminoAprasas, Veiksmas } from './tipai.ts';
import { beAtsakymu, eik, padetis, tinka, type Padetis } from './medis.ts';
import { arRodytiData, likoZodziais, skaiciuokTermina, terminoBukle, trukmeZodziais, type TerminoRezultatas } from './terminai.ts';
import { faktai } from './faktai.ts';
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
  /** Skaičiuojant nuo ankstesnės dienos terminas jau būtų praėjęs: kita pusė gali sakyti, kad pavėlavai. */
  gincytina?: boolean;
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
  /** Veiksmas, kurį liepia antraštė (jei duomenyse nurodytas). */
  pirmas: string | undefined;
  santrauka: string;
  pavojus?: string;
  veiksmai: Record<Kada, PlanoVeiksmas[]>;
  terminai: PlanoTerminas[];
  dokumentai: Dokumentas[];
  /** Planas, koks buvo prieš paskutinį kitos pusės atsakymą. */
  pries: Planas | undefined;
  /** Ankstesnių etapų rastai (pvz., pirmoji pretenzija). */
  ankstesni: Dokumentas[];
  padetis: Padetis;
  irodymai: Irodymas[];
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

/** Raštas pildomas pagal to etapo, kuriame jis atsirado, atsakymus. */
export function dokumentoPlanas(p: Planas | undefined, dokId: string): Planas | undefined {
  return !p || p.dokumentai.some((x) => x.id === dokId) ? p : dokumentoPlanas(p.pries, dokId);
}

/** Iki kiek likusių dienų veiksmas keliamas į „Dabar pat“ ir į „Šiandien“. */
const DABAR_IKI = 1, SIANDIEN_IKI = 3;

/**
 * `atsakyta` – diena, kai žmogus atsakė. Ne šiandiena: antraip išsaugoto plano terminas kasdien slinktų pirmyn.
 * `dabar` – šiandiena: pagal ją kaskart iš naujo parenkama veiksmų eilė, antraštė ir dokumentų tekstas.
 */
export function sudarykPlana(s: Situacija, isAtsakymu: Atsakymai, d: Duomenys, atsakyta: string, dabar: string = atsakyta): Planas | undefined {
  const pad = padetis(s, isAtsakymu);
  if (!pad) return undefined;
  const p = pad.pabaiga;
  let atsakymai: Atsakymai = { ...pad.atsakymai, ...faktai(pad.atsakymai, dabar) };
  const ar = <T extends { kai?: Veiksmas['kai'] }>(x: T) => tinka(x.kai, atsakymai, p.id);
  /** Etape rodoma tik tai, kas jam skirta. */
  const savas = (x: { kai?: Veiksmas['kai'] }) => ar(x) && (!p.etapas || (x.kai?.pabaiga as string[] | undefined)?.includes(p.id) === true);
  const panaudoti = new Set<string>();
  const rodyk = (tekstas: string) => {
    teiginiaiTekste(tekstas).forEach((id) => panaudoti.add(id));
    return irasykTerminus(tekstas, d.teiginiai).replace(/\{(d|f):([a-z0-9_-]+)\}/g, (_, rusis: string, id: string) => {
      const x = rusis === 'f' ? atsakymai[`f:${id}`] : terminai.find((t) => t.aprasas.id === id)?.rezultatas?.data;
      if (rusis === 'd') return x ? `apie ${dataZodziais(x)}` : 'gerokai vėliau';
      if (!x) throw new Error(`${s.id}: „{f:${id}}“ neturi reikšmės`);
      return x;
    });
  };

  const liko = (data: string) => terminoBukle(data, dabar).liko;
  // Kita pusė jau atsakė, vadinasi, raštas išsiųstas: ankstesnio žingsnio terminas įvykdytas ir nebegąsdina, nebent pažymėta kitaip.
  const terminai = s.terminai.filter((t) => savas(t) || (p.kartu && t.lieka?.includes(pad.pagrindas) && tinka(t.kai, atsakymai, pad.pagrindas))).map((aprasas): PlanoTerminas => {
    const teiginys = d.teiginiai[aprasas.teiginys];
    if (!teiginys) throw new Error(`${s.id}: nėra teiginio „${aprasas.teiginys}“`);
    panaudoti.add(teiginys.id);
    if (!arRodytiData(teiginys)) return { aprasas, teiginys, tipas: 'nepatikrinta' };
    // Kelios galimos pradžios: imama vėliausia žinoma (pvz., apie atleidimą sužinota anksčiau, nei jis įvyko).
    const datos = (ids: string | string[]) => [ids].flat().map((id) => (id === 'siandien' ? atsakyta : id === 'dabar' ? dabar : atsakymai[id])).filter((x): x is string => !!x && arData(x)).sort();
    const pradzios = datos(aprasas.nuo), pradek = (x: string) => (aprasas.dar ? skaiciuokTermina(x, aprasas.dar, false).data : x), iki = (x: string) => skaiciuokTermina(pradek(x), teiginys.terminas!, !aprasas.neperkelti).data;
    let nuo = pradzios.at(-1);
    if (!nuo) return { aprasas, teiginys, tipas: 'be_datos' };
    // Atsarga: kol galima, rodoma saugesnė data. Jai praėjus lieka vėlesnė, jei pagal ją dar spėjama.
    const velesne = aprasas.velesne && datos(aprasas.velesne).at(-1);
    if (velesne && velesne > nuo && liko(iki(nuo)) < 0 && liko(iki(velesne)) >= 0) { pradzios.unshift(nuo); nuo = velesne; }
    const gincytina = liko(iki(pradzios[0]!)) < 0 && liko(iki(nuo)) >= 0;
    const tikras = skaiciuokTermina(pradek(nuo), teiginys.terminas!, !aprasas.neperkelti);
    // Nenukeliamas terminas sekmadienį, o įstaiga nedirba: kviečiame anksčiau, kol ta diena dar neatėjo.
    const anksciau = aprasas.istaigoje && aprasas.neperkelti ? ankstesneDarboDiena(tikras.data) : tikras.data;
    const rezultatas = anksciau < tikras.data && liko(anksciau) >= 0 ? { ...tikras, data: anksciau, anksciau: true } : tikras;
    return { aprasas, teiginys, tipas: 'data', nuo, rezultatas, gincytina };
  });
  terminai.sort((a, b) => (a.rezultatas?.data ?? '9999').localeCompare(b.rezultatas?.data ?? '9999'));

  const datuoti = (ids: string[] | undefined) => terminai.filter((t) => t.tipas === 'data' && ids?.includes(t.aprasas.id));

  // Plano būsena: nuo jos priklauso antraštė, veiksmų eilė ir tai, ko prašoma dokumente.
  const pagrindinis = p.terminas?.map((id) => terminai.find((t) => t.aprasas.id === id)).find((t) => t);
  const kitos = p.laukia && tinka(p.laukia.kai, atsakymai, p.id) ? datuoti([p.laukia.terminas].flat()).at(-1) : undefined;
  const laukiamaIki = kitos && liko(kitos.rezultatas!.data) >= 0 ? kitos.rezultatas!.data : undefined;
  // Laukimo laikas nepatvirtintas: datos nerodome, bet ir per anksti eiti toliau neliepiame.
  const spejama = !kitos && p.laukia && tinka(p.laukia.kai, atsakymai, p.id) ? terminai.find((t) => t.tipas === 'nepatikrinta' && [p.laukia!.terminas].flat().includes(t.aprasas.id) && t.teiginys.terminas) : undefined;
  const spejamaNuo = spejama && [spejama.aprasas.nuo].flat().map((id) => atsakymai[id]).filter((x): x is string => !!x && arData(x)).sort().at(-1);
  const laukia = !!laukiamaIki || (!!spejamaNuo && liko(skaiciuokTermina(spejamaNuo, spejama!.teiginys.terminas!, !spejama!.aprasas.neperkelti).data) >= 0);
  const bukle = ((): PlanoBukle => {
    if (laukia) return 'laukia';
    if (pagrindinis?.tipas !== 'data') return 'nezinoma';
    const b = terminoBukle(pagrindinis.rezultatas!.data, dabar).bukle;
    return b === 'praejo' ? 'praejo' : b === 'yra_laiko' ? 'yra' : 'skubu';
  })();
  atsakymai = { ...atsakymai, bukle, gincytina: pagrindinis?.gincytina ? 'taip' : 'ne' };
  if (pagrindinis?.nuo) atsakymai['f:nuo'] = dataZodziais(pagrindinis.nuo);
  if (pagrindinis?.rezultatas) atsakymai['f:iki'] = dataZodziais(pagrindinis.rezultatas.data);
  // Terminas baigėsi nedarbo dieną ir prašymas teikiamas jau po jos: raštas tai turi pasakyti tiesiai.
  if (pagrindinis?.rezultatas?.perkelta && bukle !== 'praejo' && dabar > pagrindinis.rezultatas.pradine) Object.assign(atsakymai, { nukelta: 'taip', 'f:baigesi': dataZodziais(pagrindinis.rezultatas.pradine) });

  // Perimtas terminas be veiksmo klaidintų: tada paliekamas ir pradinio plano veiksmas, kuris jį įvykdo.
  const mano = s.veiksmai.filter(savas);
  const aprepti = new Set(mano.flatMap((v) => v.iki ?? []));
  const perimti = p.kartu ? s.veiksmai.filter((v) => !mano.includes(v) && tinka(v.kai, atsakymai, pad.pagrindas) && v.iki?.some((id) => !aprepti.has(id) && terminai.some((t) => t.aprasas.id === id))) : [];

  const veiksmai: Planas['veiksmai'] = { dabar: [], siandien: [], savaite: [], veliau: [] };
  const skubus: { v: PlanoVeiksmas; kada: Kada }[] = [];
  for (const v of [...mano, ...perimti]) {
    // Terminai surikiuoti pagal datą: rūpi artimiausias dar nepraėjęs, o jei praėjo visi, tai vėliausias.
    const ts = datuoti(v.iki), t = ts.find((x) => liko(x.rezultatas!.data) >= 0) ?? ts.at(-1);
    const n = t && liko(t.rezultatas!.data);
    const tekstas = n !== undefined && n < 0 && v.praejus ? v.praejus : v.tekstas;
    const nauji = new Set([...(v.teiginiai ?? []), ...[tekstas, ...(v.kaip ?? [])].flatMap(teiginiaiTekste)]);
    nauji.forEach((id) => panaudoti.add(id));
    const x: PlanoVeiksmas = { ...v, tekstas: rodyk(tekstas), kaip: v.kaip?.map(rodyk), teiginiai: [...nauji] };
    if (v.palauk && laukia) { veiksmai.veliau.push({ ...x, pastaba: laukiamaIki ? `Palauk iki ${dataZodziais(laukiamaIki)}` : 'Dabar dar per anksti. Kiek tiksliai laukti, patvirtinti nepavyko, todėl pasitikslink telefonu.' }); continue; }
    if (t && n! <= SIANDIEN_IKI) {
      x.pastaba = n! >= 0 ? `${likoZodziais(n!)}.` : v.praejus ? undefined : `Terminas praėjo. ${t.aprasas.praleidus}`;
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

  const kitaip = p.kitaip?.find((x) => tinka(x.kai, atsakymai, p.id));
  const antraste = laukia ? p.laukia!.antraste.replace('{data}', laukiamaIki ? dataZodziais(laukiamaIki) : '')
    : kitaip?.antraste ?? (bukle === 'skubu' || bukle === 'praejo' ? p[bukle] : undefined) ?? p.antraste;
  // Antraštė ir pirmas darbas imami iš tos pačios vietos: kita antraštė reiškia ir kitą darbą.
  const pirmas = [(laukia ? p.laukia!.pirmas : kitaip?.antraste ? kitaip.pirmas
    : (bukle === 'skubu' || bukle === 'praejo') && p[bukle] ? p[`${bukle}_pirmas`] : p.pirmas) ?? []].flat()
    .find((id) => Object.values(veiksmai).some((x) => x.some((v) => v.id === id)));
  const santrauka = laukia ? p.laukia!.santrauka
    : bukle === 'praejo' && p.praejo ? pagrindinis!.aprasas.praleidus
    : kitaip?.santrauka ?? p.santrauka;

  const tekstai = (x: SalyginisTekstas[]) => x.filter(ar).map((k) => {
    k.teiginiai?.forEach((id) => panaudoti.add(id));
    return { ...k, tekstas: rodyk(k.tekstas) };
  });
  const klaidos = tekstai(s.klaidos);
  const teisininkas = tekstai(s.teisininkas);

  /** Laukas, kurį įjungia kito to paties rašto lauko pasirinkimas: ar jį rodyti, sprendžia rašto ekranas. */
  const priklauso = (l: Dokumentas['laukai'][number], dok: Dokumentas) => Object.keys(l.kai ?? {}).some((k) => dok.laukai.some((x) => x.id === k));
  const paruosk = (dok: Dokumentas): Dokumentas => ({
    ...dok, ...(typeof dok.slepti === 'object' ? { slepti: tinka(dok.slepti, atsakymai, p.id) } : {}), laukai: dok.laukai.filter((l) => ar(l) || priklauso(l, dok)).map((l) => ({ ...l, neprivalomas: typeof l.neprivalomas === 'object' ? tinka(l.neprivalomas, atsakymai, p.id) : l.neprivalomas })),
  });
  const pirmasRastas = (x: Dokumentas) => (x.id === pad.zingsniai.at(-1)?.atsakas.dokumentas ? 0 : 1);
  const dokumentai = s.dokumentai.filter(savas).map(paruosk).sort((a, b) => pirmasRastas(a) - pirmasRastas(b));

  return {
    situacija: s, padetis: pad, irodymai: s.irodymai.filter((x) => tinka(x.kai, isAtsakymu, eik(s, isAtsakymu).dabar.id)), pabaigosId: p.id, bukle, atsakymai, antraste, pirmas, santrauka: rodyk(santrauka), pavojus,
    veiksmai, terminai, klaidos, teisininkas,
    dokumentai,
    // Pirmasis raštas nedingsta: jo gali prireikti kaip priedo.
    get pries() { return pad.zingsniai.length ? sudarykPlana(s, beAtsakymu(isAtsakymu, pad.zingsniai.length - 1), d, atsakyta, dabar) : undefined; },
    get ankstesni() {
      const pries = this.pries;
      return pries ? [...pries.dokumentai, ...pries.ankstesni].filter((x) => !dokumentai.some((y) => y.id === x.id)) : [];
    },
    telefonai: s.telefonai.filter(savas),
    teiginiai: [...panaudoti].map((id) => {
      const t = d.teiginiai[id];
      if (!t) throw new Error(`${s.id}: nėra teiginio „${id}“`);
      return t;
    }),
  };
}

export const KADA_EILE: Kada[] = ['dabar', 'siandien', 'savaite', 'veliau'];

/**
 * Iki trijų darbų, nuo kurių pradėti. Raštas, kurį šiandien liepia parašyti antraštė, ir darbas, nuo kurio
 * priklauso terminas, tarp jų turi būti visada. Pirmas – tas, kurį duomenyse nurodo antraštė (`pirmas`), o jam
 * atlikus ar nenurodžius lieka įprasta eilė (dažniausiai pradžioje saugumas ar 112).
 */
export function pirmiDarbai(p: Planas, atlikta: string[]): string[] {
  const visi = KADA_EILE.flatMap((k) => p.veiksmai[k]);
  const like = visi.filter((v) => !atlikta.includes(v.id));
  const r = (like.length ? like : visi).slice(0, 3);
  const rastas = p.padetis.zingsniai.at(-1)?.atsakas.dokumentas;
  // Kol laukiame kitos pusės, rašto, kurį siųsti dar anksti, pirmo nesiūlome.
  const antras = rastas && like.find((v) => v.dokumentas === rastas && !(v.palauk && p.bukle === 'laukia'));
  const liepiamas = like.find((v) => v.id === p.pirmas);
  if (liepiamas) return [liepiamas, ...(antras && antras !== liepiamas ? [antras] : []), ...r.filter((v) => v !== antras && v !== liepiamas)].slice(0, 3).map((v) => v.id);
  if (antras) {
    const kiti = r.filter((v) => v !== antras).slice(0, 2);
    // Kai gresia pavojus, skambutis 112 lieka pirmas net tada, kai laukia raštas.
    return (p.pavojus && kiti[0]?.telefonas === '112' ? [kiti[0], antras, ...kiti.slice(1)] : [antras, ...kiti]).map((v) => v.id);
  }
  const rastai = like.filter((v) => v.dokumentas);
  // Antraštė „...parašyk paaiškinimą“ ir darbas „Parašyk paaiškinimą įstaigai“ atpažįstami iš bendros žodžio šaknies.
  const saknys = (p.antraste.toLowerCase().match(/[a-ząčęėįšųūž]{8,}/g) ?? []).map((z) => z.slice(0, 7)).filter((z) => !/^(parašyk|šiandie|kreipki|vartoto)/.test(z));
  const zodziai = (v: PlanoVeiksmas) => `${v.tekstas} ${p.dokumentai.find((d) => d.id === v.dokumentas)?.pavadinimas ?? ''}`.toLowerCase();
  const butini = [...new Set([
    /rašt|rašy/i.test(p.antraste) ? rastai.find((v) => saknys.some((z) => zodziai(v).includes(z))) ?? rastai.find((v) => p.veiksmai.dabar.includes(v) || p.veiksmai.siandien.includes(v)) : undefined,
    like.find((v) => v.dokumentas && v.iki?.some((id) => p.padetis.pabaiga.terminas?.includes(id))),
  ])].filter((v): v is PlanoVeiksmas => !!v && !r.includes(v));
  if (!butini.length) return r.map((v) => v.id);
  const lieka = r.filter((v) => !v.dokumentas).slice(0, 3 - butini.length - r.filter((v) => v.dokumentas).length);
  const imami = new Set([...lieka, ...r.filter((v) => v.dokumentas), ...butini]);
  return visi.filter((v) => imami.has(v)).slice(0, 3).map((v) => v.id);
}
