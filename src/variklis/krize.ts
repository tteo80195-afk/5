import type { Kalba, Krize } from './tipai.ts';
import { atstumas, paprastink } from './paieska.ts';

/** Žodis prasideda ieškoma šaknimi; ilgose šaknyse leidžiama viena klaida. */
const panasu = (z: string, saknis: string) =>
  z.startsWith(saknis) || (saknis.length >= 6 && [-1, 0, 1].some((n) => z.length >= saknis.length + n && atstumas(z.slice(0, saknis.length + n), saknis, 1) <= 1));

const ARTIMAS = '(?:vyr[aoui]\\w*|zmon\\w*|zmogaus|tev[aoui]\\w*|teci\\w*|motin\\w*|mam\\w*|patev\\w*|pamot\\w*|partner\\w*|sugyvent\\w*|vaikin\\w*|sunus|sunaus|dukra|dukros|brol\\w*|ses(?:uo|ers)\\w*|sutuoktin\\w*)';
/** Ginčas su įstaiga ar svetimu žmogumi: tam turime situacijas, todėl vien „grasina“ kortelės nerodo. */
/** „Vaiko tėvas neduoda pinigų vaikui“ – išlaikymas, o ne pinigų atėmimas namuose. */
const ISLAIKYMAS = /\bvaiko (tev|mam)|neduoda pinigu vaik/;
const SVETIMAS = /\b(kaimyn|antstol|darbdav|darb[aou]|sef|virsinink|bos(as|o)\b|direktor|vadov|atleis|teism|baud|nuomotoj|nuomo|seiminink|savinink|sukci|bank|policij|isjung|atjung|kolektor|inkaso|kredit|skol|pardavej|parduotuv)/;
/** „Nebenoriu gyventi šiame bute“ – apie būstą, ne apie gyvybę. */
const APIE_BUSTA = /gyv\w* (cia|kartu|(su )?(siuo |tokiu |tokiais )?(kaimyn|vyr|zmon|tevais|anyt|uosv|nuomotoj|seiminink)|((siame|sitame|tame|tokiame|nuomojamame) )?(bute|name|kambar)|bute|bendrabut|name\b|kaime|mieste|lietuvoj|vilniuj|kaun|klaiped)/;

function gyvybe(t: string, zodziai: string[]): boolean {
  if (zodziai.some((z) => ['nusizud', 'savizud', 'zudytis', 'zudysi'].some((s) => panasu(z, s)))) return true;
  if (/\b(noriu|norisi|noreciau|galvoju|planuoju|mintys) (apie )?(tik )?(numirt|mirt[iy]|mirc|mirti)/.test(t)) return true;
  if (/\b(geriau|kad|jog) (as )?(jau )?(numirciau|mirciau|nebebuciau|nebuciau gim|manes nebutu|manes nebebutu)/.test(t)) return true;
  if (/\b(noriu|norisi|galvoju) (viska )?(baigti|nutraukti) (su )?(savo )?(gyvenim|viska\b)|\b(baigti|nutraukti|atimti) (savo |sau )?gyvyb?|\b(baigti|nutraukti) (savo )?gyvenim|pasitrauk\w* is gyvenim/.test(t)) return true;
  if (/\bpasikar(t|ti|siu)\b|\bsuicid|\b(viskas|gyvenimas) beprasm|\bgyvent\w* ne(be)?(noriu|galiu|verta)|\b(pavargau|nebeturiu jegu|neturiu jegu) (gyvent|but\w*$)|(^|ne(be)?matau )nera prasmes$|^prasmes ne(be)?ra$/.test(t)) return !APIE_BUSTA.test(t);
  if (/\bnepabusti\b|\bnebepabusti\b/.test(t)) return true;
  if (/\b(save|sau) (zalo|zaloj|zaloti|pjaust|kenk|susizal|noriu pakenkti)|\bzaloju save|\bpjaustau(si)?\b|\bpakenkti sau\b/.test(t)) return true;
  if (/\bgyvenim\w* (man )?(jau )?(neturi prasm|bepras|neverta|nebeturi prasm)|\bnera (del )?(ko|prasmes) (gyvent|kelt)|\bne(be)?turiu del ko gyvent|\bneverta gyvent/.test(t)) return true;
  // „Nebematau prasmės“ – taip; „nematau prasmės mokėti“ – ne.
  if (/\bne(be)?(matau|jauciu)( jokios| gyvenimo)* prasm\w*( (gyvent|gyvenim|but\b|kelt|toliau|niek|jokio|visk)|$)|\bprasmes ne(be)?matau( (gyvent|gyvenim)|$)/.test(t)) return true;
  if (/\bne(be)?(noriu|norisi|galiu|sinori)( as| daugiau| taip| toliau| jau| cia)* (gyv(e|en|ent|enti|et|eti|ntei|enit)?\b|buti\b|egzist)/.test(t)) return !APIE_BUSTA.test(t) && !/buti (\w)/.test(t);
  return false;
}

/** Darbe patiriamas priekabiavimas ar patyčios: reikia ir žmogaus, kuris išklausys, ir darbo inspekcijos. */
const DARBAS = /\b(darb[aeiou]\w*|darbdav\w*|sef\w*|virsinink\w*|bos(as|o|ui|e)|direktor\w*|vadov\w*|koleg\w*|bendradarb\w*|klient\w*)\b/;
/** „Mane liečia“ apie taisyklę ar mokestį, ne apie žmogų. */
const APIE_TAISYKLE = /\b(istatym|taisykl|bauda|baudos|mokest|sutart|pakeitim|nauj|tvark|skol|kompensac|isimt)/;
const LYTINIS = /\b(is|pa|su)?zag[iy]n\w*|\b(is|su)?tvirkin\w*|\bpriekab(iauj|iav|e\b|es\b)\w*|\blytisk\w* (priekab|prievart|isnaud|smurt)\w*|\bseksual\w* (priekab|prievart|isnaud|smurt)\w*|\b(graibo|grabalioja|cupineja|cupinejo|apgraibe|grabinejasi)\b|\bvercia (mane )?(su juo )?(mylet|seks|gulet)\w*/;

function smurtas(t: string, zodziai: string[]): boolean {
  if (LYTINIS.test(t)) return true;
  if (/\b(liecia|liete|paliete) (mane|man)\b|\bmane (liecia|liete|paliete)\b/.test(t) && !APIE_TAISYKLE.test(t)) return true;
  if (/\b(is manes|manes|is musu) (\w+ ){0,2}tyciojasi|tyciojasi is manes|\bpatycios\b|\bpatiriu patycias/.test(t)) return true;
  if (/\b(trenke|trenkia|suduoda|sudave|smoge|smogia|spyre|spiria|ikando|kumsciuoja) (man|mane|jai|mamai|vaikui|vaikams|seseriai|broliui)\b(?! i (masin|automob|gal|sona|dur|bamper))|\b(kumsci\w*|uz plauku|tampo mane|su peiliu|grasina peiliu)\b/.test(t) && !/\b(masin|automob)/.test(t)) return true;
  // „Tėvas geria ir mušasi“, „tėvai daužosi“: ne prieš mane, bet namuose nesaugu.
  if (new RegExp(`\\b(?:${ARTIMAS}|namuose|namie|seimoje)\\b`).test(t) && /\b(mus(asi|esi|tis|davosi|asis)|(ap|su)simus\w*|dauzosi|smaug(iasi|esi)|stumdosi|pes(asi|esi|tynes)|spardosi)\b/.test(t) && !SVETIMAS.test(t)) return true;
  if (new RegExp(`\\b${ARTIMAS} .*\\b(?:bijau|bijome|bijom)\\b`).test(t) && !/\b(mir[et]|numir|ligon|serg|operac|vez)/.test(t) && !SVETIMAS.test(t)) return true;
  if (/prievart\w* (pasiras|rasy|ises|isei)|prievartin/.test(t)) return false;
  // Matančiam smurtą pas kaimynus tinka kaimyno situacija: joje pirmas žingsnis – 112.
  if (/^kaimyn\w* (musa|muse|smurtau\w*) \w+/.test(t) && !/\b(mane|man|mus)\b/.test(t)) return false;
  if (zodziai.some((z) => panasu(z, 'smurta') || /^(is)?prievart/.test(z) || /^(su|pri|ap)?mus(a|e|es|dav\w*|ti|im\w*|am\w*|sit\w*)$/.test(z) || /^(pa)?smaug/.test(z) || /^uzmus(iu|ti|ia|e|siu|s)?$/.test(z) || /^nuzud/.test(z))) return true;
  if (new RegExp(`\\bbij(au|o|ome|om) (?:\\w+ ){0,2}?(?:${ARTIMAS}|jo|grizti namo|eiti namo|buti namie|buti namuose)\\b`).test(t) && !SVETIMAS.test(t)) return true;
  if (/\b(grasin|grasym|persekioj|skriaudz|terorizuoj)/.test(t)) return !SVETIMAS.test(t);
  if (new RegExp(`\\b${ARTIMAS} (?:\\w+ ){0,2}?(?:zemina|kontroliuoja|dauzo|uzdaro|uzrakina|neisleidzia|spardo|stumdo|kelia ranka|persekioja|sekioja|atima pinigus|neduoda pinigu|neleidzia iseiti|terorizuoja)`).test(t) && !SVETIMAS.test(t) && !ISLAIKYMAS.test(t)) return true;
  return /\b(neisleidzia is namu|uzrakin\w* namuose|kelia (pries mane )?ranka|(dauzo|spardo|stumdo) mane|mane (dauzo|spardo|stumdo))\b/.test(t);
}

type KalbosId = Kalba['id'];
const SAVAS_RU = '(?:муж|жена|отец|отчим|мать|мама|папа|парень|партнер|сын|брат|он|она)', SAVAS_UK = '(?:чоловік|дружина|батько|вітчим|мати|мама|тато|хлопець|партнер|син|брат|він|вона)';
const SAVAS_PL = '(?:maz|zona|ojciec|ojczym|matka|chlopak|partner\\w*|syn|brat|on|ona)', SAVAS_EN = '(?:husband|wife|father|stepfather|mother|boyfriend|girlfriend|partner|son|brother|dad|he|she)';
/** Kitomis kalbomis atpažįstame aiškiausias frazes. Tekstas jau supaprastintas: „й“ virsta „и“, „ї“ – „і“, „ё“ – „е“. */
const KITOS_KALBOS: [KalbosId, Krize['id'], RegExp][] = [
  ['ru', 'netektis', /покончил[аи]? (жизнь|с собо)|повесил(ся|ась)/],
  ['uk', 'netektis', /покінчи(в|ла|ли) (життя|з собо)|повіси(вся|лася)/],
  ['pl', 'netektis', /popelnil[ai]? samoboj|powiesil[ai]? sie/],
  ['en', 'netektis', /(committed|died by) suicide|(killed|hanged) (himself|herself)/],
  ['ru', 'gyvybe', /не (хочу|могу|хочется)( больше)? жить(?! (в|с|у|тут|здесь|рядом|на) ?)|жить( больше)? не (хочу|хочется)|покончить (жизнь|с собо)|хочу умереть|суицид|самоубииств|убить себя|повеситься|нет смысла жить|режу себя/],
  ['uk', 'gyvybe', /не (хочу|можу)( більше)? жити(?! (в|у|з|тут|поруч|на) ?)|жити( більше)? не хочу|покінчити (життя|з собо)|хочу померти|самогубств|суіцид|вбити себе|повіситися|нема[єе]? сенсу жити|ріжу себе/],
  ['pl', 'gyvybe', /nie chce( juz| mi sie)*( juz)? zyc(?! (w|z|tu|tutaj|obok|na) ?)|chce umrzec|chce sie zabic|samoboj|odebrac sobie zycie|nie mam po co zyc|tne sie/],
  ['en', 'gyvybe', /kill(ing)? myself|(want|wanna|going) (to )?die\b|end my (own )?life|(dont|don t|do not) want to (live|be alive)(?! (in|with|here|there|next|near|at) ?)|no reason to live|(hurt|harm|cut)(ing|ting)? myself/],
  ['ru', 'smurtas', new RegExp(`(^| )${SAVAS_RU} (?:меня |нас |детеи )?(?:бьет|избил|избивает|избила|душит|ударил|угрожает)|(?:бьет|бьют|избил|избивает|насилует|изнасиловал)[аи]? меня|меня (?:бьет|бьют|избил|избивает|насилует|изнасиловал)|домашнее насилие|изнасилов`)],
  ['uk', 'smurtas', new RegExp(`(^| )${SAVAS_UK} (?:мене |нас |дітеи )?(?:б є|бє|побив|побила|душить|вдарив|погрожує)|мене (?:б є|бє|б ють|бють|побив|побили|зґвалтував)|домашнє насильство|домашне насильство|зґвалтув`)],
  ['pl', 'smurtas', new RegExp(`(^| )${SAVAS_PL} (?:mnie |nas |dzieci )?(?:bije|pobil|pobila|dusi|uderzyl|grozi)|(?:bije|pobil|zgwalcil)[aio]? mnie|przemoc domow|przemoc w domu|zgwalc`)],
  ['en', 'smurtas', new RegExp(`(^| )${SAVAS_EN} (?:is |keeps )?(?:beat|beats|beating|hit|hits|hitting|chokes?|choking|threatens?|threatening|abuses?|abusing) (?:me|us|the kids|my (?:kids|children|son|daughter|mother|mum|mom))|domestic (?:violence|abuse)|raped`)],
];

const kitaKalba = (t: string) => KITOS_KALBOS.find(([, , r]) => r.test(t));
/** Kalba, kuria žmogus parašė apie pavojų; lietuviškai – undefined. */
export const krizesKalba = (uzklausa: string): KalbosId | undefined => kitaKalba(paprastink(uzklausa))?.[0];

/** Tema, kurią reikia rodyti vietoj paieškos rezultatų. Tekstas niekur nesaugomas ir nesiunčiamas. */
export function atpazinkKrize(uzklausa: string): Krize['id'] | undefined {
  const t = paprastink(uzklausa), zodziai = t.split(' ');
  const kita = kitaKalba(t);
  if (kita) return kita[1];
  // Kažkas jau mirė: žmogui reikia ir užuojautos, ir plano.
  if (/\bnusizud(e|ziusi\w*|zius\w*)\b/.test(t) && !/\b(noriu|galiu|bandau|bandz|bande)/.test(t)) return 'netektis';
  if (gyvybe(t, zodziai)) return 'gyvybe';
  return smurtas(t, zodziai) ? 'smurtas' : undefined;
}

/** Rašo vaikas arba apie vaiką: pirmas numeris turi būti Vaikų linija. */
export const arVaikas = (uzklausa: string) =>
  /\b(mokyk\w*|mokytoj\w*|klas(e|es|ej|eje|iok\w*)|patev\w*|pamot\w*|vaik(a|o|ui|e|us|ams|as|ai)|paaugl\w*|darzel\w*|dukr\w*|sunu\w*|patyc\w*|tyciojasi|globej\w*)\b|\b(mama|motina|tevas|tetis|tevai|mamos|tevu|tevo|tecio)\b.*\b(mane|manes|mus|musa|musasi|bijau)\b|\bman (\d|1\d) met/.test(paprastink(uzklausa));
/** Pavojus darbe: po kortele rodome ir darbo kelią. */
export const arDarbe = (uzklausa: string) => DARBAS.test(paprastink(uzklausa));
