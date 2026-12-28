import type { Krize } from './tipai.ts';
import { atstumas, paprastink } from './paieska.ts';

/** Žodis prasideda ieškoma šaknimi; ilgose šaknyse leidžiama viena klaida. */
const panasu = (z: string, saknis: string) =>
  z.startsWith(saknis) || (saknis.length >= 6 && [-1, 0, 1].some((n) => z.length >= saknis.length + n && atstumas(z.slice(0, saknis.length + n), saknis, 1) <= 1));

const ARTIMAS = '(?:vyr[aoui]\\w*|zmon\\w*|zmogaus|tev[aoui]\\w*|teci\\w*|motin\\w*|mam\\w*|patev\\w*|pamot\\w*|partner\\w*|sugyvent\\w*|vaikin\\w*|sunus|sunaus|dukra|dukros|brol\\w*|ses(?:uo|ers)\\w*|sutuoktin\\w*)';
/** Ginčas su įstaiga ar svetimu žmogumi: tam turime situacijas, todėl vien „grasina“ kortelės nerodo. */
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

function smurtas(t: string, zodziai: string[]): boolean {
  if (/prievart\w* (pasiras|rasy|ises|isei)|prievartin/.test(t)) return false;
  // Matančiam smurtą pas kaimynus tinka kaimyno situacija: joje pirmas žingsnis – 112.
  if (/^kaimyn\w* (musa|muse|smurtau\w*) \w+/.test(t) && !/\b(mane|man|mus)\b/.test(t)) return false;
  if (zodziai.some((z) => panasu(z, 'smurta') || /^(is)?prievart/.test(z) || /^(su|pri|ap)?mus(a|e|es|dav\w*|ti|im\w*|am\w*|sit\w*)$/.test(z) || /^(pa)?smaug/.test(z) || /^uzmus(iu|ti|ia|e|siu|s)?$/.test(z) || /^nuzud/.test(z))) return true;
  if (new RegExp(`\\bbij(au|o|ome|om) (?:\\w+ ){0,2}?(?:${ARTIMAS}|jo|grizti namo|eiti namo|buti namie|buti namuose)\\b`).test(t) && !SVETIMAS.test(t)) return true;
  if (/\b(grasin|grasym|persekioj|skriaudz|terorizuoj)/.test(t)) return !SVETIMAS.test(t);
  if (new RegExp(`\\b${ARTIMAS} (?:\\w+ ){0,2}?(?:zemina|kontroliuoja|dauzo|uzdaro|uzrakina|neisleidzia|spardo|stumdo|kelia ranka)`).test(t) && !SVETIMAS.test(t)) return true;
  return /\b(neisleidzia is namu|uzrakin\w* namuose|kelia (pries mane )?ranka|(dauzo|spardo|stumdo) mane|mane (dauzo|spardo|stumdo))\b/.test(t);
}

/** Tema, kurią reikia rodyti vietoj paieškos rezultatų. Tekstas niekur nesaugomas ir nesiunčiamas. */
export function atpazinkKrize(uzklausa: string): Krize['id'] | undefined {
  const t = paprastink(uzklausa), zodziai = t.split(' ');
  // Kažkas jau mirė: žmogui reikia ir užuojautos, ir plano.
  if (/\bnusizud(e|ziusi\w*|zius\w*)\b/.test(t) && !/\b(noriu|galiu|bandau|bandz|bande)/.test(t)) return 'netektis';
  if (gyvybe(t, zodziai)) return 'gyvybe';
  return smurtas(t, zodziai) ? 'smurtas' : undefined;
}
