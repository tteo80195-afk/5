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

/** „Noriu viską baigti“ – apie gyvybę; „noriu viską baigti su darbdaviu“ ar „baigti mokyklą“ – ne. */
const VISKO_PABAIGA = /\b(viska|visa tai) (tiesiog )?(greiciau )?(uz|pa)?(baigti|baigciau|baigsiu|nutraukti|nutraukciau)\b|\b(uz|pa)?(baigti|baigciau|baigsiu|nutraukti|nutraukciau) (viska|visa tai)\b|\bkad (jau )?(greiciau )?viskas (jau |greiciau )?(baigtusi|pasibaigtu)\b/;
const APIE_GINCA = /\b(su|del) (?!save|savim)\w+|\b(skyryb|sutart|santuok|darb|mokykl|studij|teism|byl|remont|ginc|santyk|vyr|zmon|kursu|projekt)/;

/** Mirtis pirmuoju asmeniu („geriau būčiau miręs“, „kad numirčiau“, „tik išnykti“): visada pagalba, niekada ne laidojimo pašalpa. */
const SAVO_MIRTIS = /\bbuciau (\w+ )?((nu)?mir(es|us|usi)|negyv\w*|ne(be)?gim\w*)\b|\b((nu)?mir(es|us|usi)|negyv\w*) (jau )?buciau\b|\b(nu)?mirciau\b|\bne(be)?(buciau|butu) (manes )?gim\w*|\b(kad|geriau|jei|kam) (\w+ )?manes (\w+ )?ne(be)?butu\b|\b(noriu|noreciau|norisi|nebenoriu|nenoriu|trokstu|svajoju|tik|kaip|geriau) (\w+ ){0,3}(isnykti|pradingti|nebebuti|nebuti|numirti|nebeegzistuoti)$|\bbe manes (\w+ )?(visiems|jiems|vaikams|seimai|zmonai|vyrui) (\w+ )?(butu|bus) (tik )?(geriau|lengviau)|\b(visiems|jiems|vaikams|seimai) (\w+ )?(butu|bus) (tik )?(geriau|lengviau) be manes|\b(nusibodo|atsibodo|pabodo|pavargau) gyvent\w*$|\bkam (man )?(dar )?(is viso )?gyventi$|\bkodel as (dar |vis dar )?gyv(as|a)\b|^(as )?mirstu$/;
const SKUBI = /\b(neatsibunda|nebeatsibunda|nepabunda|nebepabunda|nekvepuoja|nebekvepuoja|dusta|uzdusta|uzspringo|skesta|be samones|prarado samone|negaliu pazadinti|nepavyksta pazadinti|insult\w*|infarkt\w*|stipriai kraujuoja|kraujas nesustoja|nesustoja kraujas)\b/;
/** Savęs žalojimas pagal veiksmažodžio šaknį, su visais priešdėliais ir galūnėmis („persipjoviau“, „nusiskandinti“, „nusokčiau“). */
const PJOVE = /\b(per|nu|su|pa|isi)?(si)?pj(ov|aust|aun|au)\w*\b.*\b(ven|ries|gysl)\w*|\b(ven|ries|gysl)\w* .*\b(per|nu|su|pa)?(si)?pj(ov|aust|aun|au)\w*/;
const NUODAI = /\b(nu|ap)si?nuod(ij|yj)\w*/;
const APIE_MAISTA = /\b(maist|gryb|restoran|kavin|preke|parduotuv|valgykl|mesa|zuvi|dujom|dujas)/;
const KETINA = /\bnusi(nuodyt|nuodys|nuodyc|skand|saut|saus|sauc)\w*|\b(nu|is)?sok(ti|siu|ciau|s)\w* (nuo|pro|is|po) (\w+ )?(tilt|stog|balkon|skardz|aukst|lang|trauk)|\b(susi|pasi)?pjaustyt(is|i save)\b|\bsusipjaust\w*/;
const NEBEGYVENTI = /\bne(be)?nor\w* (\w+ )?gyvent\w*|\bnor\w* (\w+ )?ne(be)?gyvent\w*|\bne(be)?nor\w* (\w+ )?(at|pa)(si)?bu(st|d)\w*|\bnor\w* (\w+ )?ne(be)?(at|pa)(si)?bust\w*/;
const ISGERTA = /\b(prarijau|prarijo|isgeriau|isgere|prisigeriau|prisigere) (\w+ ){0,3}(tablec\w*|tabletes|vaistu|vaistus|migdom\w*)\b|\bperdozav/;
/** Pavojus jau įvyko: 112 turi būti pirmas. */
export const arSkubu = (uzklausa: string) => { const t = paprastink(uzklausa); return ISGERTA.test(t) || (NUODAI.test(t) && !APIE_MAISTA.test(t)); };
/** Rašoma apie kitą žmogų, ne apie save. */
export const arApieKita = (uzklausa: string) => {
  const t = paprastink(uzklausa);
  return new RegExp(`\\b(?:${ARTIMAS}|draug\\w*|kaimyn\\w*|kolege?\\w*|sunu\\w*|dukr\\w*|vaik\\w*|anuk\\w*|mociut\\w*|senel\\w*)\\b`).test(t) && /\b(nori|nebenori|zalojasi|pjaustosi|grasina|zada|kalba|susizalojo|prarijo|isgere|prisigere|sako|raso)\b/.test(t) && !/\b(noriu|nebenoriu|mane|man|as)\b/.test(t);
};
/** „Prisigersiu tablečių“, „išgersiu visas tabletes“: dar neįvyko, bet laukti negalima. */
const VAISTAI = '(?:tablec\\w*|tablet\\w*|vaist\\w*|migdom\\w*|piliul\\w*)';
const GERS = new RegExp(`\\b(?:(?:prisi|pri|susi)(?:ger(?:siu|s|t|ti|ciau)|rys(?:iu)?|ryti)|isger(?:siu|ciau)|prary(?:siu|ciau))\\b.*\\b${VAISTAI}|\\b${VAISTAI} (?:\\w+ )?(?:prisi|pri|susi)ger(?:siu|s|t|ti|ciau)\\b|\\b(?:noriu|nori|grasina|zada|sako|galvoju) .*\\bisger(?:ti|s|siu)\\b (?:\\w+ )?${VAISTAI}|\\bisger(?:siu|ciau|ti|s) (?:\\w+ )?(?:visas|visus|visa|daug|sauja|kruva|pakuote|pakeli) (?:\\w+ )?${VAISTAI}`);
const GYDOSI = /\b(nuo (galvos|skausm|temperat|gripo|slogos|kosul|alerg|gerkles|skrandzio|nugaros|spaudimo|kraujosp|persalim|uzdegim)|gydytoj|paskyr|paskirt|vairuo)/;
/** „Geriau aš dingčiau“, „manęs nebebūtų“. „Dingčiau iš šito miesto“ – ne. */
const DINGTI = /\b(dingciau|pradingciau|isnykciau|pranykciau)\b(?! (is (?!(sio )?(gyvenimo|pasaulio))|nuo ))|\bmanes (\w+ )?ne(be)?butu\b(?! (namie|namuose|darbe|mieste|lietuvoj|salyj))|\bmanes (\w+ )?(nebebus|nebeliks)$|\bbe manes (\w+ ){0,3}(geriau|lengviau|ramiau)$/;
const APIE_PALIKIMA = /\b(paveld|testament|palikim|turt|draudim|butas|buta|su butu|paskol)/;

function gyvybe(t: string, zodziai: string[]): boolean {
  if (VISKO_PABAIGA.test(t) && !APIE_GINCA.test(t)) return true;
  if (/\b(noriu|norisi|noreciau|geriau) (tiesiog )?(nebuti|nebebuti|dingti|isnykti|pradingti)( cia| gyv\w*| visai| amziams| visam laikui| is (sio )?(gyvenimo|pasaulio)| (del )?viskam)*$|\b(dingti|iseiti|pasitraukti) is (sio )?(gyvenimo|pasaulio)\b/.test(t)) return true;
  // Apie artimą žmogų arba jau įvykusį veiksmą: laukti negalima.
  if (/\b(zalojasi|pjaustosi|susizalojo|kenkia sau|zaloja save|pjausto save)\b/.test(t)) return true;
  if (ISGERTA.test(t) || PJOVE.test(t) || KETINA.test(t) || (NUODAI.test(t) && !APIE_MAISTA.test(t))) return true;
  if (NEBEGYVENTI.test(t) && !APIE_BUSTA.test(t) && !/\b(nuomin|vaik\w* nenori|nenori gyventi su)\b/.test(t)) return true;
  if (GERS.test(t) && (!GYDOSI.test(t) || /\b(visas|visus|daug)\b/.test(t))) return true;
  if (DINGTI.test(t) && !APIE_PALIKIMA.test(t)) return true;
  if (/\bne(be)?nori (daugiau |toliau )?(gyventi|gyvent)$|\b(nori|grasina|zada|kalba apie) (mirti|numirti|mirti|nusizud\w*|savizud\w*|pasikart\w*|pasitraukti is gyvenimo)\b|\bnori (viska baigti|pasitraukti)$/.test(t)) return true;
  if (SAVO_MIRTIS.test(t) && !APIE_PALIKIMA.test(t)) return true;
  if (zodziai.some((z) => ['nusizud', 'savizud', 'zudytis', 'zudysi'].some((s) => panasu(z, s)))) return true;
  if (/\b(noriu|norisi|noreciau|galvoju|planuoju|mintys) (apie )?(tik )?(numirt|mirt[iy]|mirc|mirti)/.test(t)) return true;
  if (/\b(geriau|kad|jog) (as )?(jau )?(numirciau|mirciau|nebebuciau|nebuciau gim|manes nebutu|manes nebebutu)/.test(t)) return true;
  if (/\b(noriu|norisi|galvoju) (viska )?(baigti|nutraukti) (su )?(savo )?gyvenim|\b(baigti|nutraukti|atimti) (savo |sau )?gyvyb?|\b(baigti|nutraukti) (savo )?gyvenim|pasitrauk\w* is gyvenim/.test(t)) return true;
  if (/\bpasikar(t|ti|siu)\b|\bsuicid|\b(viskas|gyvenimas) beprasm|\bgyvent\w* ne(be)?(noriu|galiu|verta)|\b(pavargau|nebeturiu jegu|neturiu jegu) (gyvent|but\w*$)|(^|ne(be)?matau )nera prasmes$|^prasmes ne(be)?ra$/.test(t)) return !APIE_BUSTA.test(t);
  if (/\bne(be)?(at|pa)?(si)?bu(sti|sciau|st)\b|\b(uzmigti|uzmigciau) (amziams|amzinai|amzinu miegu|visam laikui)\b|\bkad (rytoj\w*|rytas|rytdiena) (niekada )?ne(be)?(ateitu|isausu)\b/.test(t)) return true;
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

/** Kas muša ką nors iš šeimos: „tėtis girtas daužo mamą“. Galūnė be nosinės sutampa su vardininku, todėl žiūrime ir žodžių tvarkos. */
const MUSA = '(?:(?:su|pri|ap|uz)?dauz(?:o|e|ys|osi)|(?:su|pri|ap|uz)?mus(?:a|e|ineja|davo)|(?:pa)?smaug(?:ia|e|davo)|(?:su|pri)?spard(?:o|e|ydavo)|spir(?:ia|davo)|stumd(?:o|e|ydavo)|talz(?:o|e)|(?:uz)?puol(?:a|e|dineja)|trank(?:o|e)|(?:pri|su)?lup(?:a|o)|kankina|skriaudzia|smurtauja|terorizuoja)';
const SEIMOS_ZMOGU = '(?:mam(?:a|yte|ute)|motina|tev(?:a|eli|us)|te(?:ti|cia|cius|te)|patevi|pamote|brol(?:i|iuka|yti|ius)|ses(?:e|eri|ute|yte|es|eris)|mociut(?:e|es)|bobute|senel(?:i|e|ius|es)|diduka|vaik(?:a|us|uti|ucius)|mazyl(?:i|ius)|kudiki|dukr(?:a|as|ele|yte|eles)|sun(?:u|us|eli)|zmona|vyra|sutuoktin(?:i|e)|sugyventin(?:i|e)|teta|dede|anuk(?:a|e|us|es|eli)|pusbroli|pussesere|uosv(?:e|i)|anyta|marcia|zenta|seima|(?:mus )?visus(?: namie| namuose| seimoje)?)';
const MUSA_SEIMA = new RegExp(`\\b${MUSA} (?:\\w+ ){0,3}?${SEIMOS_ZMOGU}\\b|\\b(?!vaik)(?:${ARTIMAS}|dede|uosvis|zentas|senelis) (?:(?:girt|isger|vel|nuolat|savo|mano|musu)\\w* )*${SEIMOS_ZMOGU} (?:\\w+ )?${MUSA}\\b`);
/** „Tėvai sudaužė mašiną“, „mama puola į paniką“ – ne smurtas. */
const NE_SMURTAS = /\b(rekord|kiausin|vabal|uod|muses?\b|masin|automob|telefon|avarij|panik|depresij|isterij|nevilt|kosul|skausm|nemig|migren|temperat|grip|suo\b|suns\b)/;
/** Artimas žmogus + mušimo šaknis + žmogus („vaikinas trenkė mano draugei“) arba veiksmažodis sakinio gale („sugyventinis pritrenkė“). Daiktas („sudaužė telefoną“) netinka. */
const SMUGIS = '(?:su|pri|ap|uz|par|is|at|nu)?(?:trenk|trank|dauz|mus|spyr|spir|spard|smog|smaug|stum|puol|talz|kumsc|griebi|cakt|zeid|zaloj)\\w*';
const KAM = '(?:man|mane|mus|mums|mano \\w+|savo \\w+|draug(?:e|ei|ui|a)|jai|ja|ji|jam)';
const SMURTAUJA = new RegExp(`\\b(?:${ARTIMAS}|draugas|ex|eks|buves|buvusi) (?:\\w+ ){0,3}(?:${SMUGIS} (?:\\w+ )?${KAM}\\b|${KAM} (?:\\w+ )?${SMUGIS}|${SMUGIS}$)`);
const MUSTYNES_NAMIE = /\b(girt\w*|isger\w*|prisiger\w*)\b.*\b(siauteja|siaucia|lauzo dur\w*|dauzo (daikt|bald|ind|dur)\w*)\b/;

function smurtas(t: string, zodziai: string[]): boolean {
  // „Tėvai daužo kiaušinius“, „užmušė vabalą“: tai ne smurtas prieš žmogų.
  if (/\b(dauz\w*|muse|musa|uzmus\w*|sumus\w*) (\w+ )?(kiausin\w*|vabal\w*|uod\w*|muse|rekord\w*)\b/.test(t)) return false;
  if (LYTINIS.test(t)) return true;
  if (SMURTAUJA.test(t) && !NE_SMURTAS.test(t)) return true;
  if (/\b(liecia|liete|paliete) (mane|man)\b|\bmane (liecia|liete|paliete)\b/.test(t) && !APIE_TAISYKLE.test(t)) return true;
  if (/\b(is manes|manes|is musu) (\w+ ){0,2}tyciojasi|tyciojasi is manes|\bpatycios\b|\bpatiriu patycias/.test(t)) return true;
  if (/\b(trenke|trenkia|suduoda|sudave|smoge|smogia|spyre|spiria|ikando|kumsciuoja) (man|mane|jai|mamai|motinai|vaikui|vaikams|seseriai|sesei|sesutei|broliui|broliukui|tevui|teciui|mociutei|seneliui|dukrai|sunui|zmonai|vyrui)\b(?! i (masin|automob|gal|sona|dur|bamper))|\b(kumsci\w*|uz plauku|tampo mane|su peiliu|grasina peiliu)\b/.test(t) && !/\b(masin|automob|suo\b|suns\b|kate\b)/.test(t)) return true;
  // „Tėvas geria ir mušasi“, „tėvai daužosi“: ne prieš mane, bet namuose nesaugu.
  if (new RegExp(`\\b(?:${ARTIMAS}|namuose|namie|seimoje)\\b`).test(t) && /\b(mus(asi|esi|tis|davosi|asis)|(ap|su)simus\w*|dauzosi|smaug(iasi|esi)|stumdosi|pes(asi|esi|tynes)|spardosi)\b/.test(t) && !SVETIMAS.test(t)) return true;
  if (new RegExp(`\\b${ARTIMAS} .*\\b(?:bijau|bijome|bijom)\\b`).test(t) && !/\b(mir[et]|numir|ligon|serg|operac|vez)/.test(t) && !SVETIMAS.test(t)) return true;
  if (/prievart\w* (pasiras|rasy|ises|isei)|prievartin/.test(t)) return false;
  // Matančiam smurtą pas kaimynus tinka kaimyno situacija: joje pirmas žingsnis – 112.
  if (new RegExp(`^kaimyn\\w* (?:\\w+ )?(?:${MUSA}|smurtau\\w*) \\w+`).test(t) && !/\b(mane|man|mus)\b/.test(t)) return false;
  if (zodziai.some((z) => panasu(z, 'smurta') || /^(is)?prievart/.test(z) || /^(su|pri|ap)?mus(a|e|es|dav\w*|ti|im\w*|am\w*|sit\w*)$/.test(z) || /^(pa)?smaug/.test(z) || /^uzmus(iu|ti|ia|e|siu|s)?$/.test(z) || /^nuzud/.test(z))) return true;
  if ((MUSA_SEIMA.test(t) && !NE_SMURTAS.test(t)) || MUSTYNES_NAMIE.test(t)) return true;
  if (/\bkel(ia|e) ranka (pries|ant|i) (mam|motin|tev|broli|ses|vaik|dukr|sun|zmon|vyr|mociut|senel)/.test(t)) return true;
  if (new RegExp(`\\bbij(au|o|ome|om) (?:\\w+ ){0,2}?(?:${ARTIMAS}|jo|grizti namo|eiti namo|buti namie|buti namuose)\\b`).test(t) && !SVETIMAS.test(t)) return true;
  if (/\b(grasin|grasym|persekioj|skriaudz|terorizuoj)/.test(t)) return !SVETIMAS.test(t);
  if (new RegExp(`\\b${ARTIMAS} (?:\\w+ ){0,2}?(?:zemina|kontroliuoja|dauzo|uzdaro|uzrakina|neisleidzia|spardo|stumdo|atima telefona|atima dokumentus|atima pasa|tikrina telefona|seka mane|neduoda telefono|kelia ranka|persekioja|sekioja|atima pinigus|neduoda pinigu|neleidzia iseiti|terorizuoja)`).test(t) && !SVETIMAS.test(t) && !ISLAIKYMAS.test(t)) return true;
  return /\b(neisleidzia is namu|uzrakin\w* namuose|kelia (pries mane )?ranka|(dauzo|spardo|stumdo) mane|mane (dauzo|spardo|stumdo))\b/.test(t);
}

/** Liūdesys, vienatvė, nerimas: ne pavojus, bet žmogui gali padėti pokalbis. */
const SUNKU = /\bniekam (\w+ )?ne(be)?reik|\bmanes niekam|\bnerandu (sau )?vietos|\bged(ziu|ejim|ul)\w*|\bilgiuosi (mirus|mam|tev|vyro|zmonos|sun|dukr|brol|ses|mociut|senel)|\bsusitaikyti su .*(mirt|netekt)|\b(liudna|liudesys|liudesi\w*|vienis\w*|vienatv\w*|depresij\w*|panikos atak\w*|ne(be)?turiu su kuo (pa)?(si)?(kalbeti|sneketi)|ne(be)?turiu (nei vieno |ne vieno )?draug(u|o)$|niekam ne(be)?reikaling\w*|niekam ne(be)?rupiu|niekam manes ne(be)?reikia|niekam (as )?ne(be)?reikia manes|visi mane paliko|neturiu uz ko (uz)?sikabinti|niekas manes ne(be)?(supranta|isklauso)|niekas ne(be)?(supranta|isklauso) manes|niekas ne(be)?(supranta|isklauso)$|perdegiau|perdegimas|pervargau|issekau|jauciuosi (perdeg\w*|pervarg\w*|issek\w*)|nemiga|(is|nuo|del) (nerimo|streso|minciu|itampos)|(negaliu|nebegaliu|nepavyksta) (naktimis )?(uzmigti|miegoti)( naktimis| nakti)?$|bijau mirti|(nieko ne(be)?noriu|ne(be)?noriu nieko)$|mano gyvenimas (baigtas|baigesi|sugriuvo|zlugo)|jauciuosi (labai )?(blogai|prastai|tuscia\w*|bejeg\w*))\b|\b(apem\w*|jauciu|kankina|didelis|nuolatinis|turiu) nerim\w*|\bnerimas\b|\bnuolat nerimauju\b|\b(labai|sunku|pavargau nuo) (visko|ant dusios|sirdyje)\b|\bsunku (ant sirdies|dvasiskai|emociskai|psichologiskai)\b|^(as )?(jau )?nebegaliu( daugiau| taip| visko| istverti| pakelti| jau)*$|\b(noriu|reikia) (su kuo nors )?(pasikalbeti|issikalbeti|pasisneketi)( su (kuo nors|zmogumi|psichologu))?$/;

/** „Nuolat verkiu“, „esu labai vienas“, „bijau ateities“. „Esu vienas savininkas“ ar „vaikas verkia“ – ne. */
const VIENAS_VERKIU = /\b(verkiu|apsiverkiu|raudu|(noriu|noris|norisi|pradedu) verkti)\b|\b(esu|likau|jauciuosi|as) (\w+ )?(labai|visai|visiskai|tok(s|ia)) vien(as|a|ut\w*)\b|\b(esu|likau|jauciuosi) (\w+ ){0,2}?vien(as|a|ut\w*)( pasauly\w*| namie| namuose)?$|^(as )?(labai |visai |visiskai )?vien(as|a) (esu|likau|jauciuosi)$|\bbijau (labai )?(del )?(savo )?(ateities|rytojaus|visko|kas bus( toliau| su manim| rytoj)?$)|\bateitis (mane )?(labai )?(gasdina|baugina)\b|\bnezinau kaip (man )?(toliau )?gyventi( toliau)?$/;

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
  if (SKUBI.test(t) && !/\b(suo|suns\w*|kat(e|in\w*)|zmogzud\w*|kompiuter\w*|telefon\w*|masin\w*|automobil\w*)\b/.test(t)) return 'skubi';
  if (/\bnusizud(e|ziusi\w*|zius\w*)\b/.test(t) && !/\b(noriu|galiu|bandau|bandz|bande)/.test(t)) return 'netektis';
  if (PJOVE.test(t) && /pjoviau|pjove/.test(t)) return 'skubi';
  if (gyvybe(t, zodziai)) return 'gyvybe';
  if (smurtas(t, zodziai)) return 'smurtas';
  return SUNKU.test(t) || VIENAS_VERKIU.test(t) ? 'pokalbis' : undefined;
}

/** Rašo vaikas arba apie vaiką: pirmas numeris turi būti Vaikų linija. */
export const arVaikas = (uzklausa: string) =>
  /\b(mokyk\w*|mokytoj\w*|klas(e|es|ej|eje|iok\w*)|patev\w*|pamot\w*|vaik(a|o|ui|e|us|ams|as|ai)|paaugl\w*|darzel\w*|dukr\w*|sunu\w*|patyc\w*|tyciojasi|globej\w*)\b|\b(mama|motina|tevas|tetis|tevai|mamos|tevu|tevo|tecio)\b.*\b(mane|manes|mus|musa|musasi|bijau)\b|\b(tetis|tete|tevas|mama)\b.*\b(dauzo|smaugia|spardo|puola|talzo|stumdo)\b.*\b(mam|tet|tev|broli|ses)\w*|\bman (\d|1\d) met/.test(paprastink(uzklausa));
/** Rašo suaugęs apie skriaudžiamą savo vaiką: jam reikia kitokių žodžių nei pačiam vaikui. */
export const arApieVaika = (uzklausa: string) => {
  const t = paprastink(uzklausa);
  return /\b(mano|musu) (\w+ )?(vaik\w*|sun(us|u|ui|aus)|dukr\w*|anuk\w*|mazyl\w*|paaugl\w*)\b|\b(vaika|vaikus|vaikui|sunu|sunui|dukra|dukrai|dukrele|anuka|anuke) (\w+ ){0,2}(musa|muse|mus\w*|skriaudz\w*|smurtau\w*|liecia|terorizuoja|uzgaulioja|spardo|stumdo)|\b(musa|muse|skriaudzia|liecia|spardo|stumdo) (mano |musu )?(vaika|vaikus|sunu|dukra|dukrele|anuka|anuke)\b/.test(t)
    && !/\b(mane|man|manes)\b/.test(t);
};
/** Pavojus darbe: po kortele rodome ir darbo kelią. */
export const arDarbe = (uzklausa: string) => DARBAS.test(paprastink(uzklausa));
