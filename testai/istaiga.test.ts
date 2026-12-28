import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { kaipTekstas, uzpildyk } from '../src/variklis/dokumentas.ts';
import { arApieKita, arSkubu, atpazinkKrize } from '../src/variklis/krize.ts';
import { sukurkPaieska } from '../src/variklis/paieska.ts';
import { sudarykPlana, type Planas } from '../src/variklis/planas.ts';

const d = ikelkDuomenis(), DABAR = '2026-12-28';
const visa = sukurkPaieska(d.situacijos, d.kitosTemos), pirmas = (q: string) => visa(q).rasta[0]?.situacija.id;
const plan = (a: Record<string, string>) => sudarykPlana(d.situacijos.find((s) => s.id === 'istaiga')!, a, d, DABAR)!;
const tekstas = (p: Planas, id: string) => kaipTekstas(uzpildyk(p.dokumentai.find((x) => x.id === id)!, {}, p.atsakymai, p.pabaigosId, d.teiginiai, DABAR)).replace(/\u00a0/g, ' ');

describe('U42: įstaiga atsisakė arba tyli', () => {
  it.each(['Sodra atsisakė mokėti išmoką', 'sodra atsisake', 'savivaldybė atsisakė kompensacijos', 'savivaldybe nedave pasalpos', 'savivaldybė neatsako į mano prašymą', 'migracija atsisakė duoti leidimą gyventi', 'migracija tyli jau tris mėnesius', 'užimtumo tarnyba neatsako', 'sodra neskyre ligos ismokos', 'savivaldybė tyli'])('paieška: %s', (q) => expect(pirmas(q)).toBe('istaiga'));
  it.each([['numusiau stirna', 'eismo-ivykis'], ['ivaziavau i brieda', 'eismo-ivykis'], ['issivare is darbo be priezasties', 'atleido'], ['gimsta vaikas kokios ismokos', 'gime'], ['zmona neleidzia matytis su vaiku', 'skyrybos'], ['is virsaus varva', 'kaimynas'], ['wizz air negrazina pinigu', 'skrydis'], ['bankas nuskaite pinigus be leidimo', 'sukciai'], ['negaliu susimoketi baudos', 'bauda'], ['meistras paeme avansa ir dingo', 'sukciai']])('radinys 13–15: %s → %s', (q, id) => expect(pirmas(q)).toBe(id));
  it.each(['katinas neėda', 'kur gauti darba', 'ar rytoj dirba parduotuves', 'kaip numesti svorio', 'neveikia internetas'])('svetima tema neparodo plano: %s', (q) => expect(visa(q).rasta).toEqual([]));

  it('„Sodrai“ – 20 darbo dienų ir valdyba, savivaldybei – 1 mėnuo ir komisija', () => {
    const s = plan({ kas: 'sodra', ka_sodra: 'atsisake', gauta_sodra: '2026-12-21' });
    expect(s.pabaigosId).toBe('skundas_sodra');
    // Gruodžio 24, 25, 26 ir sausio 1 d. – šventės.
    expect(s.terminai[0]!.rezultatas?.data).toBe('2027-01-21');
    expect(tekstas(s, 'skundas-istaigai')).toContain('Valstybinio socialinio draudimo fondo valdybai');
    expect(s.dokumentai[0]!.laukai.find((l) => l.id === 'atsakas_data')!.is).toBe('gauta_sodra');
    const m = plan({ kas: 'savivaldybe', ka: 'atsisake', gauta: '2026-12-21' });
    expect(m.terminai[0]!.rezultatas?.data).toBe('2027-01-21');
    expect(tekstas(m, 'skundas-istaigai')).toContain('Lietuvos administracinių ginčų komisijai');
  });
  it('tyli → priminimas → skundas dėl tylėjimo tinkamai institucijai', () => {
    const a = { ka: 'tyli', ka_sodra: 'tyli', atsakas: 'tyli', atsakas_data: '2026-11-02' };
    expect(plan({ kas: 'uzt', ka: 'tyli' }).dokumentai.map((x) => x.id)).toEqual(['priminimas']);
    expect(tekstas(plan({ kas: 'uzt', ...a }), 'skundas-del-tylejimo')).toContain('Lietuvos administracinių ginčų komisijai');
    expect(tekstas(plan({ kas: 'sodra', ...a }), 'skundas-del-tylejimo')).toContain('Valstybinio socialinio draudimo fondo valdybai');
  });
  it('tylėjus atėjęs atsisakymas skaičiuoja skundo laiką nuo gavimo dienos', () => {
    expect(plan({ kas: 'kita', ka: 'tyli', atsakas: 'atsisake', atsakas_data: '2026-12-21', gauta: '2026-12-21' }).terminai[0]!.rezultatas?.data).toBe('2027-01-21');
  });
  it('migracijai neskaičiuojama: taisyklės kitos, pirma teisininkas', () => {
    const p = plan({ kas: 'migracija' });
    expect(p.terminai).toEqual([]);
    expect(p.veiksmai.siandien.map((v) => v.id)).toContain('m-teisininkas');
  });
});

describe('U53: pavojus pirmuoju asmeniu ir likusios paieškos spragos', () => {
  it.each(['geriau būčiau miręs', 'geriau buciau mirusi', 'būčiau geriau numiręs', 'nebenoriu nieko, tik išnykti', 'noriu tik išnykti', 'kad aš numirčiau', 'geriau jau mirčiau', 'geriau būčiau negimęs', 'be manęs visiems būtų geriau', 'visiems būtų lengviau be manęs', 'kad manęs nebūtų', 'pavargau gyventi', 'kam man gyventi', 'kodėl aš dar gyva'])('pagalba, o ne laidotuvės: %s', (q) => expect(atpazinkKrize(q)).toBe('gyvybe'));
  it.each(['negaliu užmigti iš nerimo', 'negaliu miegoti', 'nebemiegu nuo streso', 'nieko nebenoriu', 'mano gyvenimas sugriuvo'])('švelni kortelė: %s', (q) => expect(atpazinkKrize(q)).toBe('pokalbis'));
  it.each([['mirė mama', 'mirtis'], ['jei mirčiau kas paveldėtų butą', undefined], ['noriu išeiti iš darbo', 'atleido'], ['Noriu pasitraukti iš darbo', 'atleido'], ['Išnyko pinigai iš sąskaitos', 'sukciai'], ['nurase pinigus is saskaitos', 'sukciai'], ['is korteles dingo 200 euru', 'sukciai'], ['kazkas nuskaite pinigus is mano saskaitos', 'sukciai'], ['negavau vaiko pinigų', 'gime'], ['savivaldybė neatsako į prašymą', 'istaiga'], ['sodra sako kad man nepriklauso', 'istaiga'], ['savivaldybe nepaskyre kompensacijos', 'istaiga'], ['sodra atmete mano prasyma', 'istaiga'], ['seniunija neatsako', 'istaiga'], ['istaiga atmete mano prasyma', 'istaiga'], ['užimtumo tarnyba atsisakė mane registruoti', 'istaiga']] as const)('be kortelės: %s → %s', (q, id) => {
    expect(atpazinkKrize(q)).toBeUndefined();
    if (id) expect(pirmas(q)).toBe(id);
  });
});

describe('nauji šnekamieji sakiniai, sugalvoti po pataisymų', () => {
  it.each(['dukra žalojasi', 'sūnus sako kad nenori gyventi', 'prarijau tabletes', 'išgėriau daug tablečių', 'žmona grasina nusižudyti', 'draugė nori mirti', 'brolis nebenori gyventi'])('gyvybė: %s', (q) => expect(atpazinkKrize(q)).toBe('gyvybe'));
  it.each(['vyras atima telefoną ir neleidžia išeiti', 'vyras tikrina telefoną'])('smurtas: %s', (q) => expect(atpazinkKrize(q)).toBe('smurtas'));
  it.each(['niekam manęs nereikia', 'visi mane paliko'])('pokalbis: %s', (q) => expect(atpazinkKrize(q)).toBe('pokalbis'));
  it.each(['nuomininkas nebenori gyventi bute', 'vaikas nenori gyventi su tėvu'])('ne pavojus: %s', (q) => expect(atpazinkKrize(q)).toBeUndefined());
  it.each([['grazinau batus o pinigu nera', 'pardavejas'], ['nusipirkau dviraciui baterija ir ji nelaiko', 'pardavejas'], ['investavau i kripto ir nebegrazina', 'sukciai'], ['bigbank skambina kasdien', 'antstolis'], ['reisa nukele i kita diena', 'skrydis'], ['sodra sumazino ligos ismoka', 'istaiga'], ['nemoka jau antra menesi', 'nesumokejo'], ['uzdare imone ir likom be algu', 'nesumokejo'], ['gavau laiska is policijos del greicio', 'bauda'], ['eks nemoka vaikams', 'islaikymas'], ['stovejau sviesofore ir man trenke', 'eismo-ivykis']] as const)('%s → %s', (q, id) => { expect(atpazinkKrize(q)).toBeUndefined(); expect(pirmas(q)).toBe(id); });
});
describe('kortelės žodžiai pagal tai, kas rašo', () => {
  it('išgėrus vaistų 112 pirmas', () => { expect(['prarijau tabletes', 'išgėriau daug migdomųjų', 'perdozavau'].filter(arSkubu)).toHaveLength(3); expect(arSkubu('noriu mirti')).toBe(false); });
  it('apie kitą žmogų – kiti žodžiai nei jam pačiam', () => {
    for (const q of ['dukra žalojasi', 'sūnus sako kad nenori gyventi', 'draugas nori nusižudyti', 'žmona grasina nusižudyti']) expect(arApieKita(q), q).toBe(true);
    for (const q of ['nebenoriu gyventi', 'noriu mirti', 'geriau būčiau miręs']) expect(arApieKita(q), q).toBe(false);
  });
});

describe('žmogui bloga dabar: tik 112', () => {
  it.each(['mama neatsibunda', 'radau tėtį, nebekvėpuoja', 'senelis be sąmonės', 'vaikas užspringo', 'močiutei turbūt insultas', 'draugas dūsta'])('%s', (q) => expect(atpazinkKrize(q)).toBe('skubi'));
  it.each(['šuo nekvėpuoja', 'tėvai daužo kiaušinius per Velykas', 'vyras užmušė vabalą', 'mirė mama'])('ne: %s', (q) => expect(['skubi', 'smurtas']).not.toContain(atpazinkKrize(q)));
});
