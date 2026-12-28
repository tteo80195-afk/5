import { expect, it, describe } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { paprastink, sukurkPaieska } from '../src/variklis/paieska.ts';

const ieskok = sukurkPaieska(ikelkDuomenis().situacijos);

/** Sakiniai sugalvoti atskirai nuo raktažodžių sąrašų: šnekamoji kalba, be nosinių, su klaidomis. */
const SAKINIAI: Record<string, string[]> = {
  atleido: ['ismete is darbo', 'mane atleido', 'sefas liepe rasyti pareiskima', 'netekau darbo', 'nutrauke darbo sutarti', 'isvare is darbo', 'atleidimas', 'sumazino etatus'],
  nesumokejo: ['nesumokejo algos', 'negaunu atlyginimo', 'sefas nemoka pinigu', 'veluoja alga', 'darbdavys nemoka', 'neismokejo atostoginiu', 'nesumokejo uz virsvalandzius'],
  pardavejas: ['negrazina pinigu uz batus', 'parduotuve nepriima atgal', 'neatsiunte prekes', 'sugedo telefonas garantija', 'nusipirkau internetu ir nori grazinti', 'brokuota preke', 'neveikia naujas saldytuvas'],
  bauda: ['gavau bauda', 'nesutinku su bauda', 'nubaude uz greiti', 'bauda uz parkavima', 'policija israse protokola', 'greicio matuoklis nufotografavo', 'baudos kvitas'],
  depozitas: ['negrazina depozito', 'nuomotojas neatiduoda uzstato', 'islikraustau is buto', 'buto seimininkas pasiliko uzstata', 'nuomos depozitas'],
  kaimynas: ['kaimynai triuksmauja', 'uzliejo buta', 'kaimynas uzpyle', 'garsi muzika nakti', 'vanduo begaa per lubas', 'virsuje geria ir rekia', 'loja suo'],
  'eismo-ivykis': ['patekau i avarija', 'trenke i masina', 'nubraukė mašiną', 'apdauze automobili', 'draudimas nemoka po avarijos', 'susidurimas', 'partrenke dviratininka'],
  mirtis: ['mire mama', 'mire tetis', 'numire senelis', 'laidotuves', 'palikimas', 'kaip gauti laidojimo pasalpa', 'paveldejau skolas', 'mirė vyras'],
  gime: ['gime vaikas', 'laukiuosi', 'vaiko pinigai', 'tevystes atostogos', 'gimė dukra', 'kudikis', 'dekretas', 'esu nescia'],
  sukciai: ['apgavo internete', 'nuskaite pinigus is korteles', 'sukciai', 'pavogė pinigus iš banko', 'suvedziau smart id kodus', 'padirbta svetaine', 'apsimete banku', 'ivedziau kortele i netikra puslapi'],
  saskaita: ['didele saskaita uz sildyma', 'brangi elektra', 'atjungs elektra', 'neturiu pinigu sumoketi uz sildyma', 'kompensacija uz sildyma', 'per daug priskaiciavo uz karsta vandeni'],
  antstolis: ['antstolis', 'gavau laiska nuo antstolio', 'arestavo saskaita', 'uzblokavo saskaita', 'skolu isieskojimas', 'turiu skolu', 'nuskaiciuoja nuo algos', 'teismo isakymas del skolos'],
};

/** Antras rinkinys: parašytas jau papildžius raktažodžius, kad matytųsi, ar neprisitaikyta tik prie pirmojo. */
const KITI: Record<string, string[]> = {
  atleido: ['direktorius sake kad nuo rytojaus nebedirbu', 'prasau parasyti kad iseinu pats is darbo'],
  nesumokejo: ['jau du menesiai be atlyginimo', 'virsininkas vis zada sumoketi alga'],
  pardavejas: ['nusipirkau suknele netinka dydis', 'uzsakiau telefona o jis neatejo', 'temu negrazina pinigu', 'sporto klubas negrazina pinigu uz abonementa', 'parduotuve bankrutavo', 'atsauke koncerta negrazina uz bilietus'],
  bauda: ['atejo laiskas kad virsijau greiti', 'nubaude uz stovejima neigaliuju vietoje'],
  depozitas: ['isikrausciau o uzstato negrazina', 'savininkas sako kad sugadinau buta ir neatiduos depozito'],
  kaimynas: ['is virsaus bega vanduo', 'negaliu miegoti nes kaimynas leidzia muzika'],
  'eismo-ivykis': ['man i gala ivaziavo masina', 'parkinge kazkas apibraize masina ir pabego'],
  mirtis: ['ka daryti kai mirsta zmogus namuose', 'mirusio tevo skolos'],
  gime: ['kokios ismokos gimus vaikui', 'kaip uzregistruoti kudiki'],
  sukciai: ['pervedziau pinigus apgavikui', 'paskambino neva is policijos ir paprase kodu'],
  saskaita: ['sildymas kainuoja per daug', 'negaliu susimoketi uz elektra'],
  antstolis: ['nebegaliu moketi greitojo kredito', 'antstoliai nuskaite visa alga'],
};
for (const [id, s] of Object.entries(KITI)) SAKINIAI[id]!.push(...s);

describe('paieška', () => {
  it('nuima nosines ir skyrybą', () => expect(paprastink('Išmetė, iš DARBO!')).toBe('ismete is darbo'));
  for (const [id, sakiniai] of Object.entries(SAKINIAI)) {
    it.each(sakiniai)(`${id}: %s`, (s) => {
      const r = ieskok(s).map((x) => x.situacija.id);
      expect(r[0]).toBe(id);
    });
  }
  it('nesąmonei nieko nerodo', () => {
    for (const s of ['qwxz', 'kepu bulvinius blynus', '']) expect(ieskok(s)).toEqual([]);
  });
  it('dviprasmiškam sakiniui parodo kelias', () => {
    const r = ieskok('nemoka pinigu').map((x) => x.situacija.id);
    expect(r).toContain('nesumokejo');
    expect(r.length).toBeGreaterThan(1);
  });
});
