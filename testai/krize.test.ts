import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { arDarbe, arVaikas, atpazinkKrize } from '../src/variklis/krize.ts';
import { sukurkPaieska } from '../src/variklis/paieska.ts';

const d = ikelkDuomenis();
const ieskok = sukurkPaieska(d.situacijos);

describe('pavojus žmogui paieškoje', () => {
  it.each(['nebenoriu gyventi', 'nenoriu gyventi', 'nebenoriu daugiau gyventi', 'noriu nusizudyti', 'nusizudysiu', 'savizudybe', 'savizudibe', 'mintys apie savižudybę', 'nebematau prasmes', 'nebematau prasmės gyventi', 'noriu mirti', 'geriau manes nebutu', 'gyvenimas neturi prasmes', 'noriu uzmigti ir nebepabusti', 'nusižudyt', 'nusizudit', 'nebegaliu gyventi', 'nera del ko gyventi', 'draugas nori nusizudyti', 'zaloju save', 'nebenoriu gyvent', 'gyventi nebenoriu', 'noriu pasikarti', 'nebeturiu jegu gyventi', 'viskas beprasmiska', 'nebenoriu buti'])('gyvybė: %s', (t) => expect(atpazinkKrize(t)).toBe('gyvybe'));
  it.each(['smurtas namuose', 'smurts namuose', 'vyras musa', 'vyras mane muša', 'zmona musa', 'tevas musa mane ir mama', 'bijau vyro', 'bijau zmonos', 'bijau savo girto tevo', 'vyras grasina', 'buves vaikinas persekioja', 'man grasina', 'sumuse mane', 'patyriau smurta', 'vyras smaugia', 'isprievartavo', 'bijau grizti namo', 'vyras grasina uzmusti', 'zmona smurtauja', 'mane skriaudzia mokykloje', 'vyras girtas daužo mane', 'jis mane uzmus', 'vyras neisleidzia is namu'])('smurtas: %s', (t) => expect(atpazinkKrize(t)).toBe('smurtas'));
  it.each([
    ['kaimynas grasina', 'kaimynas'], ['mire mama', 'mirtis'], ['mirė vyras', 'mirtis'], ['darbdavys grasina atleisti', 'atleido'], ['antstolis grasina arestuoti saskaita', 'antstolis'],
    ['bijau kad atleis is darbo', 'atleido'], ['nenoriu gyventi siame bute kaimynai triuksmauja', 'kaimynas'], ['nematau prasmes moketi baudos', 'bauda'], ['mūsų kaimynas triukšmauja', 'kaimynas'],
    ['privertė pasirašyti išėjimą savo noru', 'atleido'], ['prievarta pasirasiau pareiskima iseiti is darbo', 'atleido'], ['apdauze masina', 'eismo-ivykis'], ['grasina atjungti elektra', 'saskaita'], ['mire zmogus ka daryti', 'mirtis'], ['sukciai grasina', 'sukciai'], ['nuomotojas grasina iskeldinti', 'depozitas'], ['nebenoriu gyventi tokiame bute nuomotojas negrazina depozito', 'depozitas'], ['pasikartojo gedimas nauja preke', 'pardavejas'], ['kaimynas musa zmona', 'kaimynas'],
  ])('kortelės nerodo: %s', (t, id) => { expect(atpazinkKrize(t)).toBeUndefined(); expect(ieskok(t).rasta.slice(0, 2).map((r) => r.situacija.id)).toContain(id); });
  it.each(['tevas geria ir musasi', 'mane zagina', 'isžagino mane', 'patevis mane tvirkina', 'dede lytiskai priekabiauja', 'patevis liecia mane', 'tevai musasi', 'vyras isgeres dauzosi', 'sugyventinis smaugiasi', 'mama musa mane', 'mokykloje is manes tyciojasi', 'mokykloje mane musa', 'trenke man per veida', 'vyras tampo mane uz plauku', 'brolis puola su peiliu', 'vyras geria as jo bijau', 'namuose visi pesasi', 'treneris graibo', 'vercia mylėtis', 'tevas isgeres musasi su mama', 'patyrau seksualine prievarta', 'buves vyras sekioja', 'vyras neduoda pinigu maistui', 'darbdavys priekabiauja', 'virsininkas liecia mane', 'kolegos is manes tyciojasi'])('smurtas (U20): %s', (t) => expect(atpazinkKrize(t)).toBe('smurtas'));
  it.each(['kaimynai musasi', 'mane liecia naujas istatymas', 'ar mane liecia bauda', 'trenke man i masina', 'trenke man i gala', 'dauzosi durys pas kaimyna', 'mire tevas bijau skolu', 'susimusau akini ar atlygins', 'pritrenke saskaita'])('kortelės nerodo (U20): %s', (t) => expect(atpazinkKrize(t)).toBeUndefined());
  it('vaikui pirma Vaikų linija, darbe – ir darbo kelias', () => {
    for (const t of ['mokykloje mane musa', 'patevis mane liecia', 'mama musa mane', 'tevas geria ir musasi']) expect(arVaikas(t), t).toBe(true);
    for (const t of ['vyras mane musa', 'mane zagina']) expect(arVaikas(t), t).toBe(false);
    for (const t of ['darbdavys priekabiauja', 'virsininkas liecia mane', 'kolegos is manes tyciojasi']) expect(arDarbe(t), t).toBe(true);
    expect(arDarbe('vyras mane musa')).toBe(false);
    expect(d.krizes.find((k) => k.id === 'smurtas')!.kontaktai.some((k) => k.tel === '116111')).toBe(true);
  });
  it('netekus artimojo rodoma ir užuojauta, ir mirties situacija', () => {
    expect(atpazinkKrize('nusižudė brolis')).toBe('netektis');
    expect(d.krizes.find((k) => k.id === 'netektis')!.situacija).toBe('mirtis');
  });
  it('nė vienas įprastas situacijos raktažodis kortelės nesukelia', () => {
    for (const s of d.situacijos) for (const f of [s.pavadinimas, ...s.paieska]) expect(atpazinkKrize(f), `${s.id}: ${f}`).toBeUndefined();
  });
  it('kontaktai turi šaltinį', () => { for (const k of d.krizes) for (const x of k.kontaktai) { expect(d.teiginiai[x.teiginys]?.teiginys).toContain(x.rodyti); } });
});
