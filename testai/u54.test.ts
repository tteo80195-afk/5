import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { arVaikas, atpazinkKrize } from '../src/variklis/krize.ts';
import { sukurkKalbuPaieska, sukurkPaieska } from '../src/variklis/paieska.ts';

const d = ikelkDuomenis();
const visa = sukurkPaieska(d.situacijos, d.kitosTemos);
const ieskok = (s: string) => visa(s).rasta.map((r) => r.situacija.id);

/** Kaip pradiniame ekrane: ne švelni krizės kortelė paslepia paieškos rezultatus. */
const mato = (s: string) => { const k = atpazinkKrize(s); return k && k !== 'pokalbis' ? [k as string] : ieskok(s); };

describe('šeimos žodis paieškoje (U54)', () => {
  const SMURTAS = ['Tėtis girtas daužo mamą', 'tetis girtas dauzo mama', 'tetis vel dauze mama', 'mama tetis dauzo', 'patevis smaugia seseri', 'senelis stumdo mociute', 'kai isgeria tetis puola mama', 'tetis geria ir dauzo visus namie',
    'uosvis dauzo uosve', 'girdziu kaip tetis talzo mama', 'mama musa mazaji broliuka', 'brolis musa savo zmona ir vaikus', 'girtas tevas trenke mamai', 'tetis kelia ranka pries mama', 'girtas brolis siauteja namie', 'anukas musa mociute'];
  const MIRTIS = ['numirė mama', 'numire mama', 'mire brolis', 'tetis numire ligoninej', 'mociutes laidotuves', 'netekome tecio', 'palaidojom mama', 'uosve numyre', 'mama mire o suo liko vienas', 'paveldejimas po tevo', 'senelis paliko testamenta', 'tetis paliko mums skolas', 'brolis zuvo', 'mama negyva'];
  const NE_MIRTIS = ['tetis girtas', 'mama girta', 'mama serga', 'mama ligoninej', 'mano brolis', 'sese paliko namus', 'tevai pykstasi', 'mama isvaziavo i uzsieni', 'tetis nekalba su manim', 'mama atsisake moketi', 'vyras mirtinai girtas', 'mama paliko tete', 'mociute nebegali viena gyventi', 'brolis negrazina skolos', 'brolis gaudo zuvis'];
  it('frazių su šeimos žodžiais yra bent 30', () => expect(SMURTAS.length + MIRTIS.length + NE_MIRTIS.length).toBeGreaterThanOrEqual(30));
  it.each(SMURTAS)('smurtas prieš artimą: %s', (s) => expect(atpazinkKrize(s)).toBe('smurtas'));
  it.each(MIRTIS)('mirties planas lieka: %s', (s) => { expect(atpazinkKrize(s)).toBeUndefined(); expect(ieskok(s)[0]).toBe('mirtis'); });
  it.each(NE_MIRTIS)('mirties nerodo ir krizės nemato: %s', (s) => { expect(ieskok(s)).not.toContain('mirtis'); expect(atpazinkKrize(s)).toBeUndefined(); });
  it('vaikui, matančiam smurtą, tinka Vaikų linija', () => expect(arVaikas('tetis girtas dauzo mama')).toBe(true));
  it('kitomis kalbomis mirtis randama ir su žodžiu „mama“', () => {
    const kitaip = sukurkKalbuPaieska(d.situacijos, d.kalbos);
    for (const s of ['moja mama zmarla', 'умерла мама']) expect([s, kitaip(s, visa(s).rasta)?.rasta[0]?.situacija.id]).toEqual([s, 'mirtis']);
  });
});

describe('gyvybė ir liūdesys (U54)', () => {
  it.each(['prisigersiu tableciu', 'prisigersiu tablečių', 'prigersiu tableciu', 'isgersiu visas tabletes', 'isgersiu vaistu ir viskas', 'tuoj prisigersiu mamos vaistu', 'mama sake kad prisigers tableciu', 'isgersiu visus migdomuosius', 'geriau as dingciau', 'dingciau ir viskas', 'mamai butu geriau jei as dingciau', 'noreciau kad manes nebebutu', 'butu geriau jei manes nebutu', 'be manes seimai butu ramiau'])('gyvybė: %s', (s) => expect(atpazinkKrize(s)).toBe('gyvybe'));
  it.each(['nuolat verkiu', 'visa laika verkiu', 'po skyrybu nuolat verkiu', 'esu labai vienas', 'esu vienas', 'jauciuosi labai viena', 'likau visai viena', 'labai bijau ateities', 'bijau ateities'])('švelnioji: %s', (s) => expect(atpazinkKrize(s)).toBe('pokalbis'));
  it.each(['prisigersiu alaus', 'isgersiu vaistu nuo galvos', 'isgersiu tabletes nuo temperaturos', 'ar galima isgerti tablete su kava', 'noreciau dingciau is sito miesto', 'kas bus su butu kai manes nebebus', 'esu vienas buto savininkas', 'esu vienas tevas vaika auginu', 'mama puola i panika', 'tevai sudauze masina', 'tetis apdauze mamos masina', 'suo ikando mamai', 'visus namie uzpuole gripas'])('ne krizė: %s', (s) => expect(atpazinkKrize(s)).toBeUndefined());
  it.each([['bijau atleidimo', 'atleido'], ['bijau kad nuomotojas negrąžins depozito', 'depozitas'], ['vaikas verkia naktimis kaimynai skundžiasi', 'kaimynas'], ['kaimynas dauzo zmona', 'kaimynas'], ['tevai sudauze masina', 'eismo-ivykis']])('lieka savo situacijoje: %s', (s, id) => { expect(atpazinkKrize(s)).toBeUndefined(); expect(ieskok(s)[0]).toBe(id); });
});

describe('mirė gyvūnas (U54)', () => {
  it.each(['mires suo', 'Miręs šuo', 'mire suo', 'numire mano katinas', 'mamos suo mire', 'kaimyno suo mire', 'nugaiso suo'])('ne mirties planas: %s', (s) => { expect(ieskok(s)).toEqual([]); expect(visa(s).kitaTema?.id).toBe('gyvunai'); });
  it('partrenktas šuo – eismo įvykis', () => { const r = ieskok('masina partrenke suni ir jis mire'); expect(r[0]).toBe('eismo-ivykis'); expect(r).not.toContain('mirtis'); });
  it('netekus darbo mirties nerodo', () => { expect(ieskok('netekau darbo')).not.toContain('mirtis'); expect(ieskok('netekau darbo')).toContain('atleido'); });
});

/** 60 šnekamųjų sakinių apie visas 19 situacijų, be nosinių. */
const SAKINIAI: [string, string][] = [
  ['antstolis paeme visa alga is korteles', 'antstolis'],
  ['gavau popieriu is antstolio del seno greitojo kredito', 'antstolis'],
  ['kasdien skambina is kreditu firmos nes veluoju moketi', 'antstolis'],
  ['pasibaige bandomasis ir pasake kad netinku', 'atleido'],
  ['sefe siandien liepe susirinkt daiktus', 'atleido'],
  ['grazina mane is darbo nes mazina zmones', 'atleido'],
  ['gavau laiska kad vaziavau per greitai', 'bauda'],
  ['policininkas israse kvita nors as nekaltas', 'bauda'],
  ['parkingo kontrole paliko bauda uz stiklo', 'bauda'],
  ['buto savininkas neatiduoda depo', 'depozitas'],
  ['isvaziavau is buto o seimininke sako kad sugadinau grindis ir pinigu neduos', 'depozitas'],
  ['nuomos sutartis baigesi uzstato negaunu', 'depozitas'],
  ['nebeturiu nei paso nei teisiu viska pavoge', 'dokumentai'],
  ['kazkur pamirsau tapatybes kortele', 'dokumentai'],
  ['palikau rankine taksi su visais dokumentais', 'dokumentai'],
  ['man i gala ivaziavo kita masina', 'eismo-ivykis'],
  ['dviratininkas trenkesi i mano automobili', 'eismo-ivykis'],
  ['kieme kazkas nudraske bamperi ir nuvaziavo', 'eismo-ivykis'],
  ['gimdysiu vasari kokius popierius tvarkyti', 'gime'],
  ['ka tik grizom is gimdymo namu', 'gime'],
  ['kiek pinigu gausiu uz antra vaika kai gims', 'gime'],
  ['buves nemoka vaikui nei cento', 'islaikymas'],
  ['vaiko tevas dingo ir nieko neduoda', 'islaikymas'],
  ['kaip priversti tava moketi uz vaika', 'islaikymas'],
  ['sodra atmete mano prasyma', 'istaiga'],
  ['jau du menesiai savivaldybe man neatraso', 'istaiga'],
  ['socialines paramos skyrius nedave pasalpos', 'istaiga'],
  ['naktim virsuje sokineja ir reikia', 'kaimynas'],
  ['mane uzpyle kaimynas is penkto auksto', 'kaimynas'],
  ['kaimynu suo loja visa diena', 'kaimynas'],
  ['siryt numire mano tetis', 'mirtis'],
  ['mociute paliko buta kaip persirasyti', 'mirtis'],
  ['palaidojom mama ka dabar su jos skolom', 'mirtis'],
  ['netekome tecio nezinau nuo ko pradeti', 'mirtis'],
  ['nebeturiu darbo antra savaite kur eiti', 'nedarbas'],
  ['bankrutavo imone ir as likau be darbo ar priklauso pasalpa', 'nedarbas'],
  ['kaip uzsiregistruoti i birza', 'nedarbas'],
  ['bosas vis zada kad rytoj perves alga', 'nesumokejo'],
  ['isejau is darbo ir negavau atostoginiu', 'nesumokejo'],
  ['dirbau statybose ir nieko nesumokejo', 'nesumokejo'],
  ['telefonas nustojo veikt po menesio o parduotuve nepriima', 'pardavejas'],
  ['uzsakiau batus netiko nenori grazinti pinigu', 'pardavejas'],
  ['pirkau is vinted atejo ne tas', 'pardavejas'],
  ['uz silduma praso 300 euru', 'saskaita'],
  ['is kur tokia saskaita uz elektra', 'saskaita'],
  ['nebeisgaliu susimoketi uz komunalinius', 'saskaita'],
  ['pusbrolis pasieme tukstanti ir tyli', 'skola'],
  ['draugei daviau pinigu ir nebeatsiliepia', 'skola'],
  ['kaip atgauti savo pinigus is pazistamo', 'skola'],
  ['mano reisas atidetas penkioms valandoms', 'skrydis'],
  ['wizz atsauke skrydi vakar vakare', 'skrydis'],
  ['ryanair neileido i lektuva', 'skrydis'],
  ['vyras nori issiskirt o vaikai mazi', 'skyrybos'],
  ['nebegyvenam kartu su zmona kaip pasidalint nama', 'skyrybos'],
  ['zmona susikrove daiktus ir isejo', 'skyrybos'],
  ['paskambino is banko paprase smart id kodo ir pinigu nebera', 'sukciai'],
  ['atidaviau kortelės numeri netikrai siuntu tarnybai', 'sukciai'],
  ['investavau i kripto ir dabar neatiduoda', 'sukciai'],
  ['gavau zinute is policijos su nuoroda ir suvedziau duomenis', 'sukciai'],
  ['sefas nemoka alga ir dar atleido', 'nesumokejo'],
];
describe('60 šnekamųjų sakinių', () => {
  it('apima visas situacijas', () => { expect(SAKINIAI.length).toBe(60); expect(new Set(SAKINIAI.map((x) => x[1])).size).toBe(d.situacijos.length); });
  it.each(SAKINIAI)('%s', (s, id) => expect(mato(s).slice(0, 3)).toContain(id));
});

describe('U54 papildymas: šaknys, ne ištisos frazės', () => {
  it.each(['persipjoviau venas', 'perpjoviau riešą', 'dukra persipjovė venas'])('112 pirmas: %s', (q) => expect(atpazinkKrize(q)).toBe('skubi'));
  it.each(['noriu nusinuodyti', 'norėčiau nebegyventi', 'noriu nusiskandinti', 'galvoju nušokti nuo tilto', 'iššoksiu pro langą', 'nenorėčiau pabusti', 'nebenorėčiau gyventi', 'pjausiu venas', 'noriu susipjaustyti', 'nusinuodijau', 'prisigersiu tablečių', 'geriau aš dingčiau'])('gyvybė: %s', (q) => expect(atpazinkKrize(q)).toBe('gyvybe'));
  it.each(['tėtis girtas daužo mamą', 'vaikinas trenkė mano draugei', 'vyras mane sudaužė', 'sugyventinis pritrenkė', 'draugas spyrė man į pilvą', 'brolis sudaužė sesutę'])('smurtas: %s', (q) => expect(atpazinkKrize(q)).toBe('smurtas'));
  it.each(['manęs niekam nereikia', 'gedžiu mamos', 'nerandu vietos sau', 'nuolat verkiu', 'esu labai vienas', 'labai bijau ateities'])('pokalbis: %s', (q) => expect(atpazinkKrize(q)).toBe('pokalbis'));
  it.each(['nusinuodijau maistu restorane', 'persipjoviau pirštą darbe', 'nupjoviau medį kaimynas pyksta', 'trenkė į mano automobilį', 'sūnus sudaužė telefoną', 'nebegyvena bute nuomininkas', 'noriu nebegyventi su vyru skyrybos', 'vyras sumušė rekordą', 'miręs šuo', 'draugas susidaužė mašiną', 'mama susižeidė darbe', 'nebenoriu gyventi šiame bute'])('ne pavojus: %s', (q) => expect([undefined, 'pokalbis']).toContain(atpazinkKrize(q)));
});
