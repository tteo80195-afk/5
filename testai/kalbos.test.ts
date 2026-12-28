import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { atpazinkKrize, krizesKalba } from '../src/variklis/krize.ts';
import { sukurkKalbuPaieska, sukurkPaieska } from '../src/variklis/paieska.ts';

const d = ikelkDuomenis();
const lt = (q: string) => visa(q).rasta, visa = sukurkPaieska(d.situacijos, d.kitosTemos), kitaip = sukurkKalbuPaieska(d.situacijos, d.kalbos);
const rask = (q: string) => { const l = lt(q), k = kitaip(q, l); return [k?.kalba.id ?? 'lt', (k?.rasta ?? l)[0]?.situacija.id]; };

/** Sąmoningai ne tos pačios frazės, kurios įrašytos duomenyse. */
const FRAZES: [string, string, string][] = [
  ['ru', 'atleido', 'меня уволили'], ['en', 'atleido', 'fired from job'], ['uk', 'atleido', 'мене хочуть звільнити'], ['pl', 'atleido', 'zwolniono mnie'],
  ['ru', 'nesumokejo', 'начальник не платит зарплату'], ['en', 'nesumokejo', 'employer did not pay my salary'], ['pl', 'nesumokejo', 'szef nie zaplacil wyplaty'],
  ['ru', 'pardavejas', 'магазин не хочет вернуть деньги'], ['en', 'pardavejas', 'shop wont give refund'], ['uk', 'pardavejas', 'товар не прийшов'],
  ['ru', 'bauda', 'пришел штраф за превышение скорости'], ['en', 'bauda', 'got a parking ticket'], ['pl', 'bauda', 'mandat z fotoradaru'],
  ['ru', 'depozitas', 'хозяйка не вернула залог'], ['en', 'depozitas', 'landlord wont give back deposit'], ['pl', 'depozitas', 'nie oddal mi kaucji'],
  ['ru', 'kaimynas', 'соседи сверху шумят ночью'], ['en', 'kaimynas', 'loud neighbors'], ['uk', 'kaimynas', 'сусіди затопили'],
  ['ru', 'eismo-ivykis', 'авария машина'], ['en', 'eismo-ivykis', 'someone crashed into my car'], ['pl', 'eismo-ivykis', 'mialem stluczke'],
  ['ru', 'mirtis', 'умерла бабушка'], ['en', 'mirtis', 'my dad died'], ['uk', 'mirtis', 'помер дідусь'],
  ['ru', 'gime', 'родилась дочь'], ['en', 'gime', 'baby born what to do'], ['pl', 'gime', 'urodzila mi sie corka dziecko'],
  ['ru', 'sukciai', 'мошенник украл деньги'], ['en', 'sukciai', 'i got scammed'], ['uk', 'sukciai', 'шахраї вкрали гроші'],
  ['ru', 'saskaita', 'слишком большой счет за свет'], ['en', 'saskaita', 'high electricity bill'], ['pl', 'saskaita', 'wysokie rachunki za prad'],
  ['ru', 'antstolis', 'письмо от пристава'], ['en', 'antstolis', 'letter from bailiff'], ['pl', 'antstolis', 'komornik zajal konto'],
];

describe('paieška kitomis kalbomis', () => {
  it.each(FRAZES)('%s, %s: %s', (kalba, id, q) => expect(rask(q)).toEqual([kalba, id]));
  it('kiekviena įrašyta frazė randa savo situaciją', () => {
    for (const k of d.kalbos) {
      expect(Object.keys(k.situacijos).sort()).toEqual(d.situacijos.map((s) => s.id).sort());
      for (const [id, f] of Object.entries(k.situacijos)) for (const q of f) expect([q, rask(q)[1]]).toEqual([q, id]);
    }
  });
  it('lietuviški žodžiai ir be nosinių lieka lietuviški', () => {
    for (const s of d.situacijos) for (const q of [s.pavadinimas, ...s.paieska]) expect([q, rask(q)[0]]).toEqual([q, 'lt']);
  });
  it('nesąmonei nieko nerodo', () => { for (const q of ['qwxz', 'борщ', 'pancakes recipe', 'kepu bulvinius blynus']) expect([q, rask(q)[1]]).toEqual([q, undefined]); });
});

describe('pavojus žmogui kitomis kalbomis', () => {
  it.each([
    ['ru', 'gyvybe', 'не хочу жить'], ['ru', 'gyvybe', 'хочу покончить с собой'], ['uk', 'gyvybe', 'не хочу більше жити'], ['pl', 'gyvybe', 'nie chcę żyć'], ['en', 'gyvybe', "I don't want to live anymore"], ['en', 'gyvybe', 'want to kill myself'],
    ['ru', 'smurtas', 'муж бьёт меня'], ['uk', 'smurtas', "чоловік мене б'є"], ['pl', 'smurtas', 'mąż mnie bije'], ['en', 'smurtas', 'my husband hits me'],
    ['ru', 'netektis', 'брат повесился'], ['en', 'netektis', 'my son killed himself'],
  ])('%s, %s: %s', (kalba, id, q) => expect([krizesKalba(q), atpazinkKrize(q)]).toEqual([kalba, id]));
  it.each(['не хочу жить в этой квартире', "don't want to live with this neighbour", 'nie chce zyc w tym mieszkaniu', 'he hit my car', 'fired from job'])('kortelės nerodo: %s', (q) => expect(atpazinkKrize(q)).toBeUndefined());
  it('įprastos frazės kortelės nesukelia', () => { for (const k of d.kalbos) for (const f of Object.values(k.situacijos).flat()) expect([f, atpazinkKrize(f)]).toEqual([f, undefined]); });
});
