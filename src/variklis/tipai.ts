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
  citata?: string | null;
  terminas?: Trukme | null;
  pastaba?: string | null;
}

export interface Institucija {
  id: string;
  pavadinimas: string;
  ka_daro: string;
  telefonas?: string | null;
  nuoroda?: string | null;
  busena: Busena;
  data: string;
}

/** Visi raktai turi tikti (IR); rakto reikšmių sąraše pakanka vienos (ARBA). Raktas `pabaiga` tikrina medžio pabaigą. */
export interface Salyga {
  [raktas: string]: string[] | Salyga | undefined;
  ne?: Salyga;
}

export interface Atsakymas {
  id: string;
  tekstas: string;
  paaiskinimas?: string;
  /** Kitas klausimas arba `pabaiga:<id>`. */
  i: string;
}

export interface Klausimas {
  klausimas: string;
  pagalba?: string;
  tipas?: 'pasirinkimas' | 'data';
  atsakymai?: Atsakymas[];
  /** Tik datai. */
  riba?: 'praeitis' | 'ateitis' | 'bet_kokia';
  i?: string;
  nezinau?: string;
}

export interface Pabaiga {
  antraste: string;
  santrauka: string;
}

export type Kada = 'dabar' | 'siandien' | 'savaite' | 'veliau';

export interface Veiksmas {
  id: string;
  kai?: Salyga;
  kada: Kada;
  tekstas: string;
  kaip?: string[];
  kur?: string;
  dokumentas?: string;
  telefonas?: string;
  teiginiai?: string[];
}

export interface TerminoAprasas {
  id: string;
  kai?: Salyga;
  pavadinimas: string;
  /** Datos klausimo id arba `siandien` – diena, kai žmogus atsakė į klausimus. */
  nuo: string;
  teiginys: string;
  /** Ką daryti, jei terminas jau praėjo. */
  praleidus: string;
  /** Teisės normos terminas, kuriam netaikomas perkėlimas į darbo dieną. */
  neperkelti?: boolean;
  /** Terminas kitai pusei (pvz., pardavėjui atsakyti): žmogus tik laukia ir pasitikrina. */
  kito?: boolean;
}

export interface Laukas {
  id: string;
  etikete: string;
  tipas?: 'tekstas' | 'ilgas' | 'data' | 'suma' | 'pasirinkimas';
  pvz?: string;
  pagalba?: string;
  neprivalomas?: boolean;
  /** Datos klausimo id, iš kurio paimti pradinę reikšmę. */
  is?: string;
  variantai?: { id: string; tekstas: string }[];
}

export type Pastraipa = string | { kai?: Salyga; jei?: string; tekstas?: string; sarasas?: string[] };

export interface Dokumentas {
  id: string;
  kai?: Salyga;
  pavadinimas: string;
  paaiskinimas: string;
  laukai: Laukas[];
  gavejas: string[];
  antraste: string;
  paantraste: string;
  pastraipos: Pastraipa[];
  priedai?: string[];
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
  pavojus?: string;
  /** Kada įspėjimą rodyti plane (prieš pirmą klausimą rodomas visada). */
  pavojus_kai?: Salyga;
  pradzia: string;
  klausimai: Record<string, Klausimas>;
  pabaigos: Record<string, Pabaiga>;
  veiksmai: Veiksmas[];
  terminai: TerminoAprasas[];
  dokumentai: Dokumentas[];
  telefonai: Telefonas[];
  klaidos: SalyginisTekstas[];
  teisininkas: SalyginisTekstas[];
}

/** Klausimo id → atsakymo id, data (YYYY-MM-DD) arba `nezinau`. */
export type Atsakymai = Record<string, string>;

export interface Duomenys {
  situacijos: Situacija[];
  teiginiai: Record<string, Teiginys>;
  institucijos: Record<string, Institucija>;
}
