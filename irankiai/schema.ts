/** Griežta duomenų failų patikra: klaida YAML faile sustabdo ir testus, ir surinkimą. */
import { z } from 'zod';

const id = z.string().regex(/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/);
const busena = z.enum(['patikrinta', 'is_istraukos', 'nepatikrinta']);
const data = z.preprocess((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v), z.string().regex(/^\d{4}-\d{2}-\d{2}$/));
const salyga: z.ZodType = z.lazy(() => z.record(z.string(), z.union([z.array(z.string()).min(1), salyga, z.array(salyga).min(2)])));
const tekstas = z.string().trim().min(1);
const url = z.string().url().startsWith('http');

export const teiginiaiSchema = z.array(z.strictObject({
  id, teiginys: tekstas, aktas: tekstas.nullable(), straipsnis: z.preprocess((v) => (typeof v === 'number' ? String(v) : v), tekstas.nullable()),
  nuoroda: url.nullable(), busena, skaityta: z.string().regex(/^[a-z0-9.-]+\.lt$/).optional(), data, galioja_iki: data.optional(), citata: tekstas.nullish(),
  terminas: z.strictObject({ kiek: z.number().int().positive(), vienetas: z.enum(['valandos', 'dienos', 'darbo_dienos', 'menesiai', 'metai']) }).nullish(),
  pastaba: tekstas.nullish(), teisininkas_siandien: z.literal(true).optional(),
}).refine((t) => t.busena === 'nepatikrinta' || t.nuoroda, 'patikrintas teiginys privalo turėti nuorodą'));

const laikotarpis = z.string().regex(/^\d{1,2}\.\d{2}–\d{1,2}\.\d{2}$/);
/** Pradžios ekrano grupės. */
export const grupesSchema = z.array(z.strictObject({ id, pavadinimas: tekstas, situacijos: z.array(id).min(1) })).min(1);

export const institucijosSchema = z.array(z.strictObject({
  id, pavadinimas: tekstas, ka_daro: tekstas, telefonas: tekstas.nullish(), nuoroda: url.nullish(), busena, data,
  darbo_laikas: z.strictObject({ i_iv: laikotarpis, v: laikotarpis, pietus: laikotarpis.optional() }).optional(),
}));

const salyginis = z.strictObject({ kai: salyga.optional(), tekstas, teiginiai: z.array(id).optional() });
const klausimas = z.strictObject({
  klausimas: tekstas, pagalba: tekstas.optional(), tipas: z.enum(['pasirinkimas', 'data', 'keli']).optional(),
  atsakymai: z.array(z.strictObject({ id, tekstas, paaiskinimas: tekstas.optional(), i: tekstas.optional() })).min(2).optional(),
  riba: z.enum(['praeitis', 'ateitis', 'bet_kokia']).optional(), i: tekstas.optional(), nezinau: tekstas.optional(),
}).refine((k) => {
  if (k.tipas === 'data') return k.i && k.riba && !k.atsakymai;
  return k.tipas === 'keli' ? k.i && k.atsakymai?.at(-1)?.id === 'ne' && k.atsakymai.every((a) => !a.i) : !k.i && k.atsakymai?.every((a) => a.i);
}, 'datai reikia i+riba; pasirinkimui – atsakymų su i; keliems – bendro i ir paskutinio atsakymo „ne“');

const pirmas = z.union([id, z.array(id).min(2)]).optional();

export const situacijaSchema = z.strictObject({
  id, pavadinimas: tekstas, trumpai: tekstas, ikona: tekstas, paieska: z.array(tekstas).min(8), raktai: z.array(tekstas).min(3), pavojus: tekstas.optional(), pavojus_kai: salyga.optional(),
  pradzia: id, klausimai: z.record(id, klausimas), pabaigos: z.record(id, z.strictObject({
    antraste: tekstas, santrauka: tekstas, terminas: z.array(id).min(1).optional(), skubu: tekstas.optional(), praejo: tekstas.optional(),
    pirmas, skubu_pirmas: pirmas, praejo_pirmas: pirmas,
    kitaip: z.array(z.strictObject({ kai: salyga, antraste: tekstas.optional(), santrauka: tekstas, pirmas })).optional(),
    kartu: z.boolean().optional(),
    etapas: z.boolean().optional(),
    laukia: z.strictObject({ terminas: z.union([id, z.array(id).min(1)]), kai: salyga.optional(), antraste: tekstas, santrauka: tekstas, pirmas }).optional(),
  }).refine((p) => !p.terminas || (p.skubu && p.praejo), 'pabaigai su terminu reikia antraščių skubu ir praejo')),
  eiga: z.array(z.strictObject({ kai: salyga, klausimas: tekstas, atsakymai: z.array(z.strictObject({
    id: z.enum(['atsisake', 'tyli', 'puse', 'atmete', 'sodra', 'laimejau', 'pralaimejau']), tekstas, paaiskinimas: tekstas.optional(), diena: tekstas, dienai: id.optional(), i: id.optional(),
    irasyk: z.record(id, tekstas).optional(), antraste: tekstas.optional(), santrauka: tekstas.optional(), pirmas, dokumentas: id,
    laukia: z.strictObject({ terminas: z.union([id, z.array(id).min(1)]), kai: salyga.optional(), antraste: tekstas, santrauka: tekstas, pirmas }).optional(),
  }).refine((a) => a.i || (a.antraste && a.santrauka), 'be naujos pabaigos reikia naujos antraštės ir santraukos')).min(1) })).default([]),
  irodymai: z.array(z.strictObject({ id, kai: salyga.optional(), tekstas, kodel: tekstas.optional() })).min(3),
  veiksmai: z.array(z.strictObject({
    id, kai: salyga.optional(), kada: z.enum(['dabar', 'siandien', 'savaite', 'veliau']), tekstas,
    kaip: z.array(tekstas).optional(), iki: z.array(id).min(1).optional(), praejus: tekstas.optional(), palauk: z.boolean().optional(), skaiciuokle: z.enum(['atleidimas', 'netesybos', 'islaikymas', 'mokestis']).optional(), kur: id.optional(), dokumentas: id.optional(), telefonas: id.optional(), teiginiai: z.array(id).optional(),
  })),
  terminai: z.array(z.strictObject({ id, kai: salyga.optional(), pavadinimas: tekstas, nuo: z.union([id, z.array(id).min(2)]), velesne: id.optional(), paaiskinimas: tekstas.optional(), teiginys: id, praleidus: tekstas, lieka: z.array(id).min(1).optional(), neperkelti: z.boolean().optional(), istaigoje: z.boolean().optional(), dar: z.strictObject({ kiek: z.number().int().positive(), vienetas: z.enum(['dienos', 'darbo_dienos']) }).optional(), kito: z.boolean().optional() })),
  dokumentai: z.array(z.strictObject({
    id, kai: salyga.optional(), pavadinimas: tekstas, paaiskinimas: tekstas,
    siuntejo_vaidmuo: tekstas.optional(), butini: z.array(id).optional(),
    laukai: z.array(z.strictObject({
      id, kai: salyga.optional(), nesaugoti: z.boolean().optional(), apie_tave: z.boolean().optional(), etikete: tekstas, tipas: z.enum(['tekstas', 'ilgas', 'data', 'suma', 'pasirinkimas']).optional(), pvz: tekstas.optional(), pagalba: tekstas.optional(),
      neprivalomas: z.union([z.boolean(), salyga]).optional(), is: z.union([id, z.array(id).min(2)]).optional(), variantai: z.array(z.strictObject({ id, tekstas })).min(2).optional(),
    }).refine((l) => (l.tipas === 'pasirinkimas') === !!l.variantai, 'variantai tik pasirinkimui')),
    slepti: salyga.optional(), gavejas: z.array(z.union([tekstas, z.strictObject({ kai: salyga, tekstas })])).min(1), antraste: tekstas, paantraste: tekstas,
    pastraipos: z.array(z.union([tekstas, z.strictObject({ kai: salyga.optional(), jei: id.optional(), skyrius: tekstas.optional(), tekstas: tekstas.optional(),
      sarasas: z.array(z.union([tekstas, z.strictObject({ kai: salyga.optional(), jei: id.optional(), tekstas })])).optional() })])).min(2),
    priedai: z.array(z.union([tekstas, z.strictObject({ kai: salyga.optional(), jei: id.optional(), tekstas })])).optional(), kaip_pateikti: z.array(tekstas).min(1),
  })),
  telefonai: z.array(z.strictObject({ id, kai: salyga.optional(), kam: id, tikslas: tekstas, sakyk: z.array(tekstas).min(1), klausk: z.array(tekstas).min(1), uzsirasyk: z.array(tekstas).min(1) })),
  klaidos: z.array(salyginis).min(3), teisininkas: z.array(salyginis).min(1),
}).superRefine((s, ctx) => {
  const yra = new Set(s.veiksmai.map((v) => v.id));
  const tikrink = (path: (string | number)[], x: string | string[] | undefined) => [x ?? []].flat().forEach((v) => { if (!yra.has(v)) ctx.addIssue({ code: 'custom', path, message: `nėra veiksmo „${v}“` }); });
  for (const [k, p] of Object.entries(s.pabaigos)) {
    for (const r of ['pirmas', 'skubu_pirmas', 'praejo_pirmas'] as const) tikrink(['pabaigos', k, r], p[r]);
    tikrink(['pabaigos', k, 'laukia', 'pirmas'], p.laukia?.pirmas);
    p.kitaip?.forEach((x, n) => tikrink(['pabaigos', k, 'kitaip', n, 'pirmas'], x.pirmas));
  }
  s.eiga.forEach((e, i) => e.atsakymai.forEach((a, n) => tikrink(['eiga', i, 'atsakymai', n, 'pirmas'], a.pirmas)));
});

export const krizesSchema = z.array(z.strictObject({
  id: z.enum(['skubi', 'gyvybe', 'smurtas', 'netektis', 'pokalbis']), antraste: tekstas, tekstas, dabar: tekstas, svelni: z.boolean().optional(), tevams: z.strictObject({ antraste: tekstas, tekstas }).optional(), artimam: z.strictObject({ antraste: tekstas, tekstas }).optional(), skubu: z.strictObject({ antraste: tekstas, tekstas }).optional(), sms: z.boolean().optional(), situacija: id.optional(),
  kontaktai: z.array(z.strictObject({ vardas: tekstas, tel: z.string().regex(/^\+?\d+$/), rodyti: tekstas, kada: tekstas, teiginys: id })),
}).refine((k) => k.kontaktai.length >= 2 || k.id === 'skubi')).length(5);

export const kalbosSchema = z.array(z.strictObject({
  id: z.enum(['ru', 'uk', 'pl', 'en']), rasta: tekstas.includes('{n}'), eilute: tekstas, krize: tekstas,
  situacijos: z.record(z.string(), z.array(tekstas).min(5).max(9)),
})).length(4);

export const kitosTemosSchema = z.array(z.strictObject({
  id, tema: tekstas, institucija: id, raktai: z.array(tekstas).optional(), paieska: z.array(tekstas).min(5),
})).min(5);

const saltinis = z.strictObject({
  pavadinimas: tekstas, nuoroda: url, skaityta: data, citata: tekstas, oficialus: z.boolean(),
  /** Kas atidarė patį puslapį; `istrauka` – niekas, matyta tik paieškoje. */
  kaip: z.enum(['perskaityta', 'perskaite_vadovas', 'istrauka']),
});
/** Vietos, kur neteisingas patarimas žmogui kainuotų daugiausia. Patvirtinta – abu šaltiniai perskaityti ir bent vienas oficialus. */
export const brangiosSchema = z.array(z.strictObject({
  id, kas_blogiausia: tekstas, situacijos: z.array(id).min(1), teiginiai: z.array(id).min(1), saltinis1: saltinis, saltinis2: saltinis,
  isvada: z.enum(['patvirtinta', 'nepatvirtinta']), pastaba: tekstas.optional(),
}).refine((x) => x.isvada === 'nepatvirtinta' || ([x.saltinis1, x.saltinis2].every((y) => y.kaip !== 'istrauka') && (x.saltinis1.oficialus || x.saltinis2.oficialus)), 'patvirtinta tik tada, kai abu šaltiniai perskaityti ir bent vienas oficialus')).length(10);
/** Kortelė „Einu į įstaigą“. */
export const langelioSchema = z.strictObject({
  istaigos: z.array(z.strictObject({ id, dar: z.array(id).optional(), einu: tekstas, prasyk: z.enum(['sprendimas', 'priemimas', 'atsakymas']) })).min(1),
  nenesk: z.array(id), nerodyti: z.array(z.strictObject({ situacija: id, kai: salyga.optional(), istaigos: z.array(id).min(1).optional() })),
  pasiimk: z.strictObject({ dokumentas: tekstas, dingo: tekstas, egzemplioriai: tekstas, be_rasto: tekstas, uz_kita: tekstas }), uz_kita: tekstas,
  prasyk: z.strictObject({ sprendimas: z.array(tekstas).min(1), priemimas: z.array(tekstas).min(1), atsakymas: z.array(tekstas).min(1) }),
});

/** „Gal nutiko ir tai?“ */
export const susijeSchema = z.array(z.strictObject({
  is: id, i: id, kai: salyga.optional(), tekstas, pastaba: tekstas.optional(), laukai: z.array(id).default([]),
  irasyk: z.record(id, z.union([z.string().regex(/^=?[a-z0-9_-]+$/), z.strictObject({ is: id, reiksmes: z.record(id, id) })])).default({}),
}));
