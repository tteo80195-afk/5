import { expect, it, describe } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { paprastink, sukurkKalbuPaieska, sukurkPaieska } from '../src/variklis/paieska.ts';
import { KONTROLE, NETURIMI, TURIMI } from './riba.ts';
import { SVETIMI, SVETIMI_KITAIP } from './svetimi.ts';

const d = ikelkDuomenis();
const visa = sukurkPaieska(d.situacijos, d.kitosTemos);
const ieskok = (q: string) => visa(q).rasta;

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
  nedarbas: ['kaip gauti nedarbo ismoka', 'bedarbio pasalpa', 'noriu registruotis darbo birzoje', 'netekau darbo reikia ismokos', 'sodra nemoka bedarbio pasalpos', 'kiek moka bedarbiams', 'kur registruotis netekus darbo'],
  // Vadovo U53: įstaiga + „atsisakė“ veda tiesiai į skundo kelią.
  istaiga: ['uzimtumo tarnyba atsisake suteikti statusa', 'sodra neatsako', 'savivaldybe atmete prasyma'],
  dokumentai: ['pameciau pasa', 'pavoge pinigine', 'dingo pinigine su visais dokumentais', 'pameciau teises', 'nerandu savo paso', 'uzsienyje pavoge rankine su pasu', 'pameciau asmens tapatybes kortele', 'isvogė piniginę autobuse'],
  skrydis: ['atsauke skrydi', 'lektuvas velavo 5 valandas', 'ryanair nemoka kompensacijos', 'neileido i lektuva', 'atsauke reisa i londona', 'oro uoste sedime jau 6 valandas', 'velavo lektuvas ir nespejau persesti', 'negrazina pinigu uz atsaukta skrydi'],
  islaikymas: ['tevas nemoka alimentu', 'negaunu alimentu', 'buves vyras nemoka uz vaikus', 'kiek alimentu priklauso', 'nebegaliu moketi alimentu'],
  skola: ['draugas skolingas negrazina', 'paskolinau draugui pinigu ir negrazina', 'brolis neatiduoda skolos', 'kaip atgauti skola is pazistamo'],
  skyrybos: ['noriu skirtis', 'vyras nori skyrybu', 'kaip issiskirti jei zmona nesutinka', 'zmona isejo ir pasieme vaikus', 'kaip dalinsimes buta po skyrybu', 'skiriames su vyru', 'nutraukti santuoka'],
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
/** Trečias rinkinys: parašytas jau griežtai atmetant svetimas temas. */
const TRETI: Record<string, string[]> = {
  atleido: ['sefe pasake kad mano etato nebebus', 'atleido per nestuma'],
  nesumokejo: ['negavau atlyginimo uz lapkriti', 'nemoka atostoginiu isejus'],
  pardavejas: ['internetu pirkti batai atejo suplysę', 'kursu organizatorius negrazina pinigu'],
  bauda: ['atejo bauda uz telefona prie vairo', 'kontrolierius israse bauda autobuse'],
  depozitas: ['negrazino uzstato uz buta', 'buto savininke sako kad sudauzem langa ir nieko negrazins'],
  kaimynas: ['kaimyno suo loja visa nakti', 'laiptineje kas nakti vakareliai'],
  'eismo-ivykis': ['apibraize durele prekybos centro aiksteleje', 'atsitrenkiau i stulpa'],
  mirtis: ['mire tevas ir paliko buta', 'kas paveldi jei nera testamento'],
  gime: ['zmona pagimde', 'kaip gauti pinigus gimus kudikiui'],
  sukciai: ['is sasakaitos dingo 300 euru', 'paspaudziau nuoroda ir suvedziau banko duomenis'],
  saskaita: ['atejo milzeniska saskaita uz dujas', 'atjunge elektra uz skola'],
  antstolis: ['antstolis nuskaite pasalpa', 'greitojo kredito imone grasina teismu'],
};
for (const [id, s] of [...Object.entries(KITI), ...Object.entries(TRETI)]) SAKINIAI[id]!.push(...s);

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
  it('svetimą temą pripažįsta: atmeta bent 9 iš 10', () => {
    const praleista = SVETIMI.filter((s) => ieskok(s).length);
    expect(SVETIMI.length).toBeGreaterThanOrEqual(80);
    expect(praleista.length, praleista.join('; ')).toBeLessThanOrEqual(SVETIMI.length / 10);
    // Pirmieji 30 – vadovo prašytas mažiausias rinkinys.
    expect(SVETIMI.slice(0, 30).filter((s) => !ieskok(s).length).length).toBeGreaterThanOrEqual(27);
  });
  it('riba vienu metu: iš 40 savų randa bent 38, iš 30 svetimų atmeta bent 27', () => {
    const nerasti = TURIMI.filter(([s, id]) => ieskok(s)[0]?.situacija.id !== id).map(([s, id]) => `${s} (${id}): ${ieskok(s).map((x) => x.situacija.id)}`);
    const praleisti = NETURIMI.filter((s) => ieskok(s).length).map((s) => `${s}: ${ieskok(s).map((x) => x.situacija.id)}`);
    expect([TURIMI.length, NETURIMI.length]).toEqual([40, 30]);
    expect(nerasti.length, nerasti.join('; ')).toBeLessThanOrEqual(2);
    expect(praleisti.length, praleisti.join('; ')).toBeLessThanOrEqual(3);
  });
  it('kontrolinis rinkinys: bent 18 iš 20', () => {
    const nerasti = KONTROLE.filter(([s, id]) => ieskok(s)[0]?.situacija.id !== id).map(([s, id]) => `${s} (${id}): ${ieskok(s).map((x) => x.situacija.id)}`);
    expect(nerasti.length, nerasti.join('; ')).toBeLessThanOrEqual(2);
  });
  it('svetimą temą kita kalba taip pat atmeta', () => {
    const kitaip = sukurkKalbuPaieska(d.situacijos, d.kalbos);
    expect(SVETIMI_KITAIP.filter((s) => kitaip(s, ieskok(s))).length).toBeLessThanOrEqual(1);
  });
  it('pamestas pasas turi savo planą ir nėra nei atleidimas, nei mirtis', () => {
    expect(ieskok('noriu pasidaryt pasa pamečiau').map((x) => x.situacija.id)).toEqual(['dokumentai']);
    // Pasibaigęs pasas – ne pamestas: plano neturime, bet nurodome įstaigą.
    const r = visa('baigesi pasas noriu naujo');
    expect(r.rasta).toEqual([]);
    expect(r.kitaTema?.institucija).toBe('migracija');
  });
  it('netekus darbo rodomi abu keliai: ginčas ir išmoka', () => {
    expect(ieskok('netekau darbo').map((x) => x.situacija.id)).toEqual(expect.arrayContaining(['atleido', 'nedarbas']));
    expect(ieskok('netekau darbo ir reikia ismokos')[0]!.situacija.id).toBe('nedarbas');
  });
  it('kiekviena kita tema randa savo įstaigą', () => {
    for (const k of d.kitosTemos) {
      expect(d.institucijos[k.institucija], k.id).toBeDefined();
      for (const f of k.paieska) expect([f, visa(f).kitaTema?.institucija, visa(f).rasta.length]).toEqual([f, k.institucija, 0]);
    }
  });
});
