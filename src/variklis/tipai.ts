/** Duomenų formos. Visas turinys gyvena `duomenys/` YAML failuose, čia tik jų aprašas. */

export type Busena = 'patikrinta' | 'is_istraukos' | 'nepatikrinta';
export type Vienetas = 'valandos' | 'dienos' | 'darbo_dienos' | 'menesiai' | 'metai';

export interface Trukme {
  kiek: number;
  vienetas: Vienetas;
}

export interface Teiginys {
  id: string;
  teiginys: string;
  aktas: string | null;
  straipsnis: string | null;
  nuoroda: string | null;
  busena: Busena;
  /** Kada paskutinį kartą tikrinta (YYYY-MM-DD). */
  data: string;
  /** Neoficiali svetainė, kurioje perskaitytas įstatymo tekstas, kai oficialaus registro atidaryti nepavyko. */
  skaityta?: string;
  /** Paskutinė diena, kurią galioja perskaityta redakcija ar suma. Vėliau teiginys virsta „pasitikrink“. */
  galioja_iki?: string;
  citata?: string | null;
  terminas?: Trukme | null;
  pastaba?: string | null;
  /** Klaida čia kainuotų daug, o dviem šaltiniais patvirtinti nepavyko (`duomenys/brangios-klaidos.yaml`). */
  teisininkas_siandien?: true;
}

export interface Institucija {
  id: string;
  pavadinimas: string;
  ka_daro: string;
  telefonas?: string | null;
  /** Skelbiamos telefono valandos: `i_iv` – pirmadienis–ketvirtadienis, `v` – penktadienis. */
  darbo_laikas?: { i_iv: string; v: string; pietus?: string | undefined } | undefined;
  nuoroda?: string | null;
  busena: Busena;
  data: string;
}

/** Visi raktai turi tikti (IR); rakto reikšmių sąraše pakanka vienos (ARBA). Raktas `pabaiga` tikrina medžio pabaigą, `bukle` – plano termino būseną. */
export interface Salyga {
  [raktas: string]: string[] | Salyga | Salyga[] | undefined;
  /** Netinka nė viena iš nurodytų sąlygų. */
  ne?: Salyga | Salyga[];
}

export interface Atsakymas {
  id: string;
  tekstas: string;
  paaiskinimas?: string;
  /** Kitas klausimas arba `pabaiga:<id>`. Kai galima žymėti kelis, kryptį nurodo pats klausimas. */
  i?: string;
}

export interface Klausimas {
  klausimas: string;
  pagalba?: string;
  /** `keli` – galima pažymėti kelis; atsakymas saugomas kaip „a,b“. */
  tipas?: 'pasirinkimas' | 'data' | 'keli';
  atsakymai?: Atsakymas[];
  riba?: 'praeitis' | 'ateitis' | 'bet_kokia';
  i?: string;
  nezinau?: string;
}

/**
 * Kokia šiandien svarbiausio plano termino būsena:
 * yra – laiko pakanka; skubu – liko iki 7 dienų;
 * praejo; laukia – dar turi atsakyti kita pusė; nezinoma – datos nėra arba termino nepatikrinome.
 */
export type PlanoBukle = 'yra' | 'skubu' | 'praejo' | 'laukia' | 'nezinoma';

/** Veiksmo id arba keli iš eilės. */
export type Pirmas = string | string[];

export interface Pabaiga {
  antraste: string;
  santrauka: string;
  /** Svarbiausio termino id. Jei jų keli, imamas pirmas, kuris šiam keliui tinka. */
  terminas?: string[];
  /** Veiksmas, kurį liepia antraštė: jis plane pirmas. Jei keli, imamas pirmas, kuris šiame plane yra. */
  pirmas?: Pirmas;
  /** Antraštės pagal termino būseną; nenurodyta – lieka įprasta. */
  skubu?: string;
  praejo?: string;
  /** Tas pats antraštėms `skubu` ir `praejo`. Nenurodyta – pirmas tas, kurio terminas arčiausiai. */
  skubu_pirmas?: Pirmas;
  praejo_pirmas?: Pirmas;
  /** Kol nepraėjo kitos pusės terminas, pirmiausia reikia palaukti. `{data}` – paskutinė jos diena. */
  laukia?: { terminas: string | string[]; kai?: Salyga; antraste: string; santrauka: string; pirmas?: Pirmas };
  /** Ta pati pabaiga, bet pagal suskaičiuotą faktą reikia pasakyti kitaip (pvz., garantija jau baigėsi). */
  kitaip?: { kai: Salyga; antraste?: string; santrauka: string; pirmas?: Pirmas }[];
  /** Bylos eigos pabaiga: lieka ir pradinio plano terminai, nes derybos jų nesustabdo. */
  kartu?: boolean;
  /** Etapas iš `sablonai.yaml`: rodomi tik jam skirti veiksmai, raštai ir pokalbiai, bendrieji jau buvo pradiniame plane. */
  etapas?: boolean;
}

/** Ką atsakė kita pusė, kai žmogus grįžta prie plano. */
export interface EigosAtsakymas {
  id: string;
  tekstas: string;
  paaiskinimas?: string;
  /** Klausimas apie dieną, pvz., „Kurią dieną atsakė?“. */
  diena: string;
  /** Datos klausimas, kurį ta diena atstoja (nuo jos skaičiuojami terminai). */
  dienai?: string;
  /** Kita plano pabaiga; nenurodyta – lieka ta pati su nauja antrašte. */
  i?: string;
  /** Medžio atsakymai, kurie dabar pasikeitė. „=klausimas“ – perimti kito klausimo atsakymą. */
  irasyk?: Record<string, string>;
  antraste?: string;
  santrauka?: string;
  /** Veiksmas, kurį liepia antraštė. Nenurodyta – tas, kuriame yra `dokumentas`. */
  pirmas?: Pirmas;
  /** Antrasis raštas: jį siūlome pirmiausia. */
  dokumentas: string;
  /** Kitos pusės laikas atsakyti dar gali būti nepasibaigęs: tada pirma laukiame. */
  laukia?: Pabaiga['laukia'];
}
export interface Eiga { kai: Salyga; klausimas: string; atsakymai: EigosAtsakymas[] }

/** Ką išsaugoti šiandien, kol nedingo. */
export interface Irodymas { id: string; kai?: Salyga; tekstas: string; kodel?: string }

export type Kada = 'dabar' | 'siandien' | 'savaite' | 'veliau';

export interface Veiksmas {
  id: string;
  kai?: Salyga;
  kada: Kada;
  tekstas: string;
  kaip?: string[];
  /** Terminai, iki kurių tai reikia padaryti: artėjant dienai veiksmas pats pakyla į viršų. */
  iki?: string[];
  /** Kitas tekstas, kai terminas jau praėjo. */
  praejus?: string;
  /** Atsakymą jau suskaičiavome: rodoma nuoroda į skaičiuoklę tame pačiame plane. */
  skaiciuokle?: 'atleidimas' | 'netesybos' | 'islaikymas' | 'mokestis';
  /** Kol plano būsena „laukia“, veiksmas atidedamas. */
  palauk?: boolean;
  kur?: string;
  dokumentas?: string;
  telefonas?: string;
  teiginiai?: string[];
}

export interface TerminoAprasas {
  id: string;
  kai?: Salyga;
  pavadinimas: string;
  /** Datos klausimo id, `siandien` – diena, kai žmogus atsakė į klausimus, arba `dabar` – tikroji šiandiena. Jei keli, imama vėliausia data. */
  nuo: string | string[];
  /** Kiek laiko praeina iki termino pradžios (pvz., kol įstaiga praneša kitai pusei). */
  dar?: Trukme;
  /** Vėlesnė diena, nuo kurios terminą irgi galima skaičiuoti: naudojama tik saugesnei datai praėjus. */
  velesne?: string;
  /** Smulkus paaiškinimas po data (vietoj įprasto „terminas kitai pusei“). */
  paaiskinimas?: string;
  teiginys: string;
  /** Ką daryti, jei terminas jau praėjo. */
  praleidus: string;
  /** Pabaigos, po kurių terminas dar galioja, nors raštas išsiųstas ir kita pusė jau atsakė. Kiti laikomi įvykdytais. */
  lieka?: string[];
  /** Teisės normos terminas, kuriam netaikomas perkėlimas į darbo dieną. */
  neperkelti?: boolean;
  /** Darbas atliekamas įstaigoje: jei nenukeliama diena nedarbo, rodoma ankstesnė darbo diena. */
  istaigoje?: boolean;
  /** Terminas kitai pusei (pvz., pardavėjui atsakyti): žmogus tik laukia ir pasitikrina. */
  kito?: boolean;
}

export interface Laukas {
  id: string;
  etikete: string;
  tipas?: 'tekstas' | 'ilgas' | 'data' | 'suma' | 'pasirinkimas';
  pvz?: string;
  pagalba?: string;
  neprivalomas?: boolean | Salyga;
  kai?: Salyga;
  /** Jautrus laukas (asmens kodas): į įrenginio atmintį nerašomas. */
  nesaugoti?: boolean;
  /** Lauką rodyti prie žmogaus duomenų, ne prie įvykio. */
  apie_tave?: boolean;
  /** Datos klausimo id, iš kurio paimti pradinę reikšmę. */
  is?: string | string[];
  variantai?: { id: string; tekstas: string }[];
}

export type SarasoEilute = string | { kai?: Salyga; jei?: string; tekstas: string };
export type Pastraipa = string | { kai?: Salyga; jei?: string; skyrius?: string; tekstas?: string; sarasas?: SarasoEilute[] };

export interface Dokumentas {
  id: string;
  kai?: Salyga;
  pavadinimas: string;
  paaiskinimas: string;
  /** Kaip dokumente vadinamas rašantis žmogus, pvz., „Ieškovas (-ė)“. */
  siuntejo_vaidmuo?: string;
  /** Siuntėjo laukai, kurie šiame dokumente būtini. */
  butini?: string[];
  laukai: Laukas[];
  gavejas: SarasoEilute[];
  /** Kada rašančio žmogaus adreso ir telefono rašte nerodyti: jį perskaitys tas, kurio žmogus bijo. */
  slepti?: Salyga | boolean;
  antraste: string;
  paantraste: string;
  pastraipos: Pastraipa[];
  priedai?: (string | { kai?: Salyga; jei?: string; tekstas: string })[];
  kaip_pateikti: string[];
}

export interface Telefonas {
  id: string;
  kai?: Salyga;
  kam: string;
  tikslas: string;
  sakyk: string[];
  klausk: string[];
  uzsirasyk: string[];
}

export interface SalyginisTekstas {
  kai?: Salyga;
  tekstas: string;
  teiginiai?: string[];
}

export interface Situacija {
  id: string;
  pavadinimas: string;
  trumpai: string;
  ikona: string;
  paieska: string[];
  /** Žodžiai, kurių vieno pakanka temai atpažinti. Keli žodžiai per tarpą – turi būti visi. */
  raktai: string[];
  pavojus?: string;
  /** Kada įspėjimą rodyti plane (prieš pirmą klausimą rodomas visada). */
  pavojus_kai?: Salyga;
  pradzia: string;
  klausimai: Record<string, Klausimas>;
  pabaigos: Record<string, Pabaiga>;
  eiga: Eiga[];
  irodymai: Irodymas[];
  veiksmai: Veiksmas[];
  terminai: TerminoAprasas[];
  dokumentai: Dokumentas[];
  telefonai: Telefonas[];
  klaidos: SalyginisTekstas[];
  teisininkas: SalyginisTekstas[];
}

/** Klausimo id → atsakymo id, data (YYYY-MM-DD) arba `nezinau`. */
export type Atsakymai = Record<string, string>;

/** Žmogui gali grėsti pavojus: vietoj situacijų rodome, kam paskambinti. */
export interface Krize {
  id: 'skubi' | 'gyvybe' | 'smurtas' | 'netektis' | 'pokalbis';
  antraste: string;
  tekstas: string;
  dabar: string;
  /** Ne pavojus, o kvietimas pasikalbėti: be 112 mygtuko, paieškos rezultatai lieka. */
  svelni?: boolean;
  /** Kai rašo tėvai apie savo vaiką. */
  tevams?: { antraste: string; tekstas: string };
  /** Žodžiai tam, kas rašo apie kitą žmogų. */
  artimam?: { antraste: string; tekstas: string };
  /** Kai pavojus jau įvyko (išgerti vaistai): pirmas 112. */
  skubu?: { antraste: string; tekstas: string };
  sms?: boolean;
  /** Situacija, kurią vis tiek verta parodyti po kortele. */
  situacija?: string;
  kontaktai: { vardas: string; tel: string; rodyti: string; kada: string; teiginys: string }[];
}

/** Paieška kita kalba: rašantis lietuviškai nemokantis žmogus vis tiek randa savo situaciją. */
export interface Kalba {
  id: 'ru' | 'uk' | 'pl' | 'en';
  rasta: string;
  eilute: string;
  krize: string;
  /** Situacijos id → frazės; pirmoji rodoma kaip pavadinimas. */
  situacijos: Record<string, string[]>;
}

/** Tema, kuriai plano neturime, bet žinome, kas padės. */
export interface KitaTema { id: string; tema: string; institucija: string; raktai?: string[]; paieska: string[] }

/** Pradžios ekrano grupė, pavyzdžiui, „Darbas“. */
export interface Grupe { id: string; pavadinimas: string; situacijos: string[] }

/** Ką daryti prie langelio: bendri patarimai, o raštai ir klausimai imami iš plano. */
export interface Langelis {
  /** `dar` – kiti įstaigų id, kurių darbai atliekami toje pačioje vietoje. */
  istaigos: { id: string; dar?: string[]; einu: string; prasyk: 'sprendimas' | 'priemimas' | 'atsakymas' }[];
  /** Raštai, kurie skirti ne tai įstaigai, prie kurios darbo stovi. */
  nenesk: string[];
  nerodyti: { situacija: string; kai?: Salyga; istaigos?: string[] }[];
  pasiimk: { dokumentas: string; dingo: string; egzemplioriai: string; be_rasto: string; uz_kita: string };
  uz_kita: string;
  prasyk: Record<'sprendimas' | 'priemimas' | 'atsakymas', string[]>;
}

/** Situacija, kuri dažnai nutinka kartu, ir kas į ją persikelia. */
export interface Susijusi {
  is: string; i: string; kai?: Salyga; tekstas: string; pastaba?: string; laukai: string[];
  irasyk: Record<string, string | { is: string; reiksmes: Record<string, string> }>;
}

export interface Duomenys {
  langelis: Langelis;
  susije: Susijusi[];
  grupes: Grupe[];
  kitosTemos: KitaTema[];
  kalbos: Kalba[];
  krizes: Krize[];
  situacijos: Situacija[];
  teiginiai: Record<string, Teiginys>;
  institucijos: Record<string, Institucija>;
}
