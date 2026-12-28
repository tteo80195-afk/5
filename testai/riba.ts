/** Projekto užsakovo prašytas vienalaikis matas: 40 sakinių apie turimas situacijas ir 30 svetimų. Rašyti atskirai nuo raktažodžių. */
export const TURIMI: [string, string][] = [
  ['sudauze masina ir pabego', 'eismo-ivykis'], ['lektuvas atsauktas', 'skrydis'], ['noriu skirtis su zmona', 'skyrybos'], ['negaunu alimentu', 'islaikymas'], ['draugas skolingas negrazina', 'skola'],
  ['man liepe rasyt pareiskima ir eit namo', 'atleido'], ['po 10 metu darbo pasake viso gero', 'atleido'], ['seniai negavau algos', 'nesumokejo'], ['darbdavys dingo ir nesumokejo', 'nesumokejo'],
  ['nauji batai suplyso per savaite', 'pardavejas'], ['siunta neatejo o pinigus nuskaite', 'pardavejas'], ['radau ant stiklo baudos lapeli', 'bauda'], ['nufotografavo greicio kamera', 'bauda'],
  ['seimininke neatiduoda uzstato', 'depozitas'], ['isikraustem is nuomojamo buto pinigu negrazino', 'depozitas'], ['kaimynai grezia sienas sekmadieni', 'kaimynas'], ['laša nuo lubu is virsutinio buto', 'kaimynas'],
  ['atsitrenke i mano masina parkinge', 'eismo-ivykis'], ['kitas vairuotojas nubrauke sona', 'eismo-ivykis'], ['mire teta ka toliau', 'mirtis'], ['kaip susitvarkyti palikima po mamos', 'mirtis'],
  ['susilaukem dukrytes kokios ismokos', 'gime'], ['laukiames vaikelio', 'gime'], ['paspaudziau nuoroda zinuteje ir dingo pinigai', 'sukciai'], ['pervedziau pinigus o ten sukciai', 'sukciai'],
  ['atejo beprotiska saskaita uz silduma', 'saskaita'], ['nori atjungti elektra nes skolingas', 'saskaita'], ['antstoliai nuskaite pusę algos', 'antstolis'], ['skolu isieskotojai skambina kasdien', 'antstolis'],
  ['likau be darbo is ko gyvent', 'nedarbas'], ['ar gausiu bedarbio pinigus', 'nedarbas'], ['uzsiregistravau uzimtumo tarnyboj kada pinigai', 'nedarbas'], ['mociute pamete pasa', 'dokumentai'], ['autobuse istrauke pinigine', 'dokumentai'],
  ['skrydis vėlavo visa nakti', 'skrydis'], ['wizzair atsauke reisa', 'skrydis'], ['vyras nenori duot skyrybu', 'skyrybos'], ['buves vyras neduoda pinigu vaikui', 'islaikymas'], ['paskolinau broliui 500 euru', 'skola'], ['pazistamas neatiduoda paskolintu pinigu', 'skola'],
];
export const NETURIMI = ['noriu isvykti dirbti i norvegija', 'kaip pasikeisti gyvenamaja vieta', 'kur gauti gimimo diena sveikinimu', 'sulūžo skalbykle kas taiso', 'vaikas serga ar reikia pazymos i mokykla', 'kaip gauti studento paskola', 'reikia nuotekų prijungimo leidimo', 'kada atidaro baseina', 'kaip pasidaryti tatuiruote', 'noriu isinuomoti buta',
  'kur nupirkti lektuvo bilieta pigiau', 'kaip susirasti drauga', 'noriu atidaryti kavine', 'ar galima vesti sunį i parka', 'skauda nugara', 'kaip gauti pensija anksciau', 'mano telefonas neijungia', 'reikia teisiu egzamino bilietu', 'kaip prisijungti prie wifi', 'kokia bausme uz vagyste',
  'noriu vestuviu nuotakos sukneles', 'kaip pakeisti banka', 'reikia seimos gydytojo', 'kur islaikyti vairavimo egzamina', 'vaikas nori zaidimu kompiuterio', 'kiek kainuoja dantu protezai', 'kaip uzsisakyti pasa vaikui kelionei', 'noriu parduoti automobili', 'kaip iskviesti santechnika', 'kur kreiptis del medzio nukirtimo'];

/** Kontrolinis rinkinys: parašytas jau sureguliavus ribą, raktažodžiai pagal jį nebekeisti. */
export const KONTROLE: [string, string][] = [
  ['vadove pasake kad daugiau neateiciau i darba', 'atleido'], ['trys savaites kaip turejau gauti atlyginima', 'nesumokejo'], ['nusipirkau dulkiu siurbli ir jis nebeveikia', 'pardavejas'], ['atejo bauda uz ne vietoj pastatyta masina', 'bauda'],
  ['uz buta palikau 400 euru uzstata ir jo nebemato', 'depozitas'], ['kaimyne kasnakt garsiai klausosi muzikos', 'kaimynas'], ['paslydo masina ir ivaziavau i kita automobili', 'eismo-ivykis'], ['mano senelis siandien mire', 'mirtis'],
  ['gime sunus kur ji uzregistruoti', 'gime'], ['apgavo skelbimu portale pervedziau avansa', 'sukciai'], ['elektros saskaita dvigubai didesne', 'saskaita'], ['antstolis uzdejo aresta', 'antstolis'],
  ['netekau darbo kur kreiptis del pasalpos', 'nedarbas'], ['traukinyje dingo pinigine su kortelem', 'dokumentai'], ['musu skrydi nukele kitai dienai', 'skrydis'], ['su zmona nebegyvenam noriu skyrybu', 'skyrybos'],
  ['vaiku tevas nemoka alimentu jau metus', 'islaikymas'], ['kolega pasiskolino pinigu ir neatiduoda', 'skola'], ['sefas nemoka uz virsvalandzius', 'nesumokejo'], ['nesutinku su bauda uz greiti', 'bauda'],
];
