import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { kaipTekstas, uzpildyk } from '../src/variklis/dokumentas.ts';
import { atpazinkKrize } from '../src/variklis/krize.ts';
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
