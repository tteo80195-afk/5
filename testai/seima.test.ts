import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { kaipTekstas, trukstami, uzpildyk } from '../src/variklis/dokumentas.ts';
import { atpazinkKrize } from '../src/variklis/krize.ts';
import { isakymoMokestis } from '../src/variklis/mokestis.ts';
import { sudarykPlana, type Planas } from '../src/variklis/planas.ts';

const d = ikelkDuomenis(), DABAR = '2026-12-28';
const plan = (id: string, a: Record<string, string>, dabar = DABAR) => sudarykPlana(d.situacijos.find((s) => s.id === id)!, a, d, dabar)!;
const visi = (p: Planas) => Object.values(p.veiksmai).flat().map((v) => v.id);
const dok = (p: Planas, id: string, r: Record<string, string> = {}) => {
  const x = p.dokumentai.find((y) => y.id === id)!;
  return { x, tekstas: kaipTekstas(uzpildyk(x, r, p.atsakymai, p.pabaigosId, d.teiginiai, DABAR)).replace(/\u00a0/g, ' ') };
};
const ISL = { kas: 'negaunu', priteista: 'ne', saugu: 'taip', tevyste: 'taip' };

describe('U41: mediacija prieš šeimos ieškinį', () => {
  it('be pažymos pirma prašoma mediacijos, su pažyma duodamas ieškinys', () => {
    const be = plan('islaikymas', { ...ISL, mediacija: 'ne' });
    expect(visi(be)).toContain('med-pradek');
    expect(be.dokumentai.map((x) => x.id)).toEqual(expect.arrayContaining(['prasymas-moketi', 'prasymas-mediacijai']));
    expect(be.dokumentai.some((x) => x.id === 'ieskinys-islaikymui')).toBe(false);
    expect(dok(be, 'prasymas-mediacijai').tekstas).toContain('prašau išduoti pažymą');
    const su = plan('islaikymas', { ...ISL, mediacija: 'turiu' });
    expect(su.antraste).toContain('Prašyk teismo');
    expect(dok(su, 'ieskinys-islaikymui').tekstas).toMatch(/PRIDEDAMA:\n1\. Mediacijos pažyma/);
  });
  it('prašymas 2026-12-28: laukiama vėliausios galimos dienos, po jos prašoma pažymos', () => {
    const a = { ...ISL, mediacija: 'pateikta', mediacijos_data: '2026-12-28' };
    const p = plan('islaikymas', a);
    expect(p.bukle).toBe('laukia');
    // 6 darbo dienos (iki sausio 6) ir 14 dienų.
    expect(p.antraste).toBe('Dėl mediacijos turi paaiškėti iki 2027 m. sausio 20 d.');
    expect(p.santrauka).toContain('Tylėjimas tavęs nesustabdo');
    expect(plan('islaikymas', a, '2027-01-21').antraste).toBe('Paklausk, ar mediacijos pažyma jau paruošta');
  });
  it('visa eiga: atsisakė → mediacija → laukiu → turiu pažymą → ieškinys', () => {
    const a = { ...ISL, mediacija: 'ne', atsakas: 'atsisake', atsakas_data: '2026-12-20' };
    expect(plan('islaikymas', a).antraste).toContain('reikia mediacijos');
    const laukiu = { ...a, atsakas2: 'tyli', atsakas2_data: '2026-12-28' };
    expect(plan('islaikymas', laukiu).bukle).toBe('laukia');
    const turiu = plan('islaikymas', { ...laukiu, atsakas3: 'atsisake', atsakas3_data: '2027-01-21' }, '2027-01-22');
    expect(turiu.pabaigosId).toBe('ieskinys');
    expect(turiu.dokumentai[0]!.id).toBe('ieskinys-islaikymui');
  });
  it('skola prašoma ne daugiau kaip už 3 metus iki ieškinio dienos', () => {
    const p = plan('islaikymas', { ...ISL, mediacija: 'turiu' });
    const t = (nuo: string) => dok(p, 'ieskinys-islaikymui', { nuo, pateiksiu: '2027-02-01', suma: '210', skola: '7560' }).tekstas;
    expect(t('2022-06-01')).toContain('įsiskolinimą už laiką nuo 2024 m. vasario 1 d. iki 2027 m. vasario 1 d. po 210,00 Eur per mėnesį');
    expect(t('2022-06-01')).toContain('7 560,00 Eur');
    expect(t('2026-05-01')).toContain('įsiskolinimą už laiką nuo 2026 m. gegužės 1 d. iki');
    expect(dok(p, 'ieskinys-islaikymui', { nuo: '2022-06-01' }).tekstas).toContain('nuo ____________ iki ____________');
  });
  it('smurto kelyje mediacijos žingsnio nėra, prašoma pagalbos centro pažymos', () => {
    const p = plan('islaikymas', { kas: 'negaunu', priteista: 'ne', saugu: 'ne', tevyste_b: 'taip' });
    expect(visi(p).filter((x) => x.startsWith('med-') || x === 'i-mediacija')).toEqual([]);
    expect(visi(p)).toContain('b-pazyma');
    expect(p.dokumentai.some((x) => x.id === 'prasymas-mediacijai')).toBe(false);
    const { x, tekstas } = dok(p, 'ieskinys-islaikymui', { vardas: 'Vardenė Pavardenė', adresas: 'Slapta g. 1', telefonas: '+370 600 00000', smurto_irodymas: 'pazyma' });
    expect(tekstas).toContain('mediacija man neprivaloma');
    expect(tekstas).toContain('specializuotos pagalbos centro pažyma');
    expect(tekstas).not.toMatch(/Slapta|600 00000/);
    expect(trukstami(x, {}).map((l) => l.id)).toEqual(expect.arrayContaining(['vardas', 'smurto_irodymas']));
    expect(trukstami(x, {}).map((l) => l.id)).not.toContain('adresas');
    expect(p.klaidos.map((k) => k.tekstas).join(' ')).not.toMatch(/matytis|grynuosius/);
  });
  it('antstoliui atsisakius: skundas per 20 dienų pačiam antstoliui', () => {
    const p = plan('islaikymas', { kas: 'negaunu', priteista: 'taip', antstolis: 'ne', atsakas: 'atsisake', atsakas_data: '2026-12-10' });
    expect(p.terminai.map((t) => t.rezultatas?.data)).toEqual(['2026-12-30']);
    expect(p.dokumentai[0]!.id).toBe('skundas-antstoliui');
    expect(dok(p, 'skundas-antstoliui').tekstas).toContain('prašau jį persiųsti teismui');
  });
  it('teismo įsakymas išlaikymui: gimimo data, vaiko gyvenamoji vieta, įrodymai tik išvardijami', () => {
    const { x, tekstas } = dok(plan('islaikymas', { ...ISL, mediacija: 'turiu' }), 'isakymas-islaikymui');
    for (const y of ['gimimo data ir vieta', 'Vaiko gyvenamoji vieta', 'Asmens kodas arba gimimo data', 'nėra kliūčių']) expect(tekstas).toContain(y);
    for (const l of x.laukai) if (['asmens_kodas', 'kito_gimimas'].includes(l.id)) expect(l.nesaugoti).toBe(true);
    expect(tekstas).not.toContain('PRIDEDAMA');
  });
  it('skyrybos: nesutinkant pirma mediacija, smurto kelyje jos nėra', () => {
    const a = { saugu: 'taip', sutariate: 'ne', vaikai: 'ne', metai: 'taip', skyrium: 'ne', kelias: 'vienam' };
    const p = plan('skyrybos', { ...a, atsakas: 'atsisake', atsakas_data: '2026-12-20' });
    expect(p.dokumentai.map((x) => x.id)).toContain('prasymas-mediacijai');
    expect(plan('skyrybos', { ...a, atsakas: 'atsisake', atsakas_data: '2026-12-20', atsakas2: 'tyli', atsakas2_data: '2026-12-28' }).antraste).toContain('2027 m. sausio 20 d.');
    expect(plan('skyrybos', { saugu: 'ne' }).dokumentai.map((x) => x.id)).toEqual(['santrauka-advokatui']);
  });
});

describe('U43: teismo įsakymas dėl skolos', () => {
  const a = { irodymas: 'pavedimas', diena: 'praejo', rasei: 'taip', reikalavimo_data: '2026-12-01', vieta: 'taip' };
  it('mokestis pagal vadovo lentelę', () => {
    expect([500, 2000, 5000].map(isakymoMokestis)).toEqual([{ popieriuje: 10, internetu: 7.5 }, { popieriuje: 15, internetu: 11.25 }, { popieriuje: 37.5, internetu: 28.13 }]);
  });
  it('pareiškime visi aštuoni privalomi punktai', () => {
    const { x, tekstas } = dok(plan('skola', a), 'duomenys-teismui', { asmens_kodas: '00000000000', skolininkas: 'Vardenis', skolininko_gimimas: '1990-01-01', darboviete: 'UAB „Pavyzdys“', suma: '800', palukanu_suma: '10', palukanos_nuo: '2026-09-28', palukanos_iki: '2026-12-28', pagrindas: 'Banko pavedimas' });
    for (const y of ['00000000000', '1990-01-01', 'UAB „Pavyzdys“', '800,00 Eur', 'nuo 2026 m. rugsėjo 28 d. iki 2026 m. gruodžio 28 d.: 10,00 Eur', 'nekyla iš vartojimo kredito', 'Banko pavedimas', 'nėra kliūčių išduoti teismo įsakymą (Civilinio proceso kodekso 431 straipsnio 2 dalis)', 'PRIDEDAMA:\n1. Sumokėto žyminio mokesčio įrodymas']) expect(tekstas).toContain(y);
    for (const id of ['asmens_kodas', 'skolininko_gimimas']) expect(x.laukai.find((l) => l.id === id)!.nesaugoti).toBe(true);
    expect(x.kaip_pateikti.join(' ')).toContain('nepridėk');
  });
  it.each([['zmogus', /gimimo data arba asmens kodas: 1990-01-01/], ['imone', /įmonės kodas: 000000000/]])('depozito pareiškime taip pat visi duomenys: %s', (nuomotojas, kas) => {
    const p = plan('depozitas', { issikraustei: 'taip', nuomotojas, priezastis: 'zala', rasei: 'taip', reikalavimo_data: '2026-12-01' });
    const { tekstas } = dok(p, 'duomenys-teismui', { nuomotojas: 'Vardenis Pavardenis', asmens_kodas: '00000000000', nuomotojo_gimimas: '1990-01-01', nuomotojo_kodas: '000000000' });
    expect(tekstas).toMatch(kas);
    for (const y of ['ne iš vartojimo kredito', '431 straipsnio 2 dalis', 'Sumokėto žyminio mokesčio įrodymas']) expect(tekstas).toContain(y);
  });
  it('nežinant adreso ar gyvenant užsienyje siūlomas ieškinys su teisininku', () => {
    const p = plan('skola', { ...a, vieta: 'ne' });
    expect(p.antraste).toContain('Pasitark dėl ieškinio');
    expect(p.dokumentai.map((x) => x.id)).toEqual(['santrauka-teisininkui']);
  });
});

describe('U42: pavojaus ir vienatvės žodžiai', () => {
  it.each(['noriu užmigti ir neatsibusti', 'noriu neatsibusti', 'noriu užmigti ir nebeatsibusti', 'norėčiau nepabusti', 'noriu užmigti amžinai', 'noriu užmigti amžiams', 'kad rytojus neateitų'])('gyvybė: %s', (t) => expect(atpazinkKrize(t)).toBe('gyvybe'));
  it.each(['nebeturiu su kuo pasikalbėti', 'niekas manęs nesupranta', 'perdegiau darbe', 'niekam nerūpiu', 'neturiu draugų', 'jaučiuosi pervargusi', 'niekas nesupranta manęs', 'pervargau'])('pokalbis: %s', (t) => expect(atpazinkKrize(t)).toBe('pokalbis'));
  it.each(['perdegė lemputė laiptinėje', 'perdegė naujas televizorius', 'niekas nesupranta šios sutarties', 'negaliu užmigti nes triukšmauja kaimynas'])('kortelės nerodo: %s', (t) => expect(atpazinkKrize(t)).toBeUndefined());
});

describe('U50: užliejimas ir atsakomybė be kaltės', () => {
  const a = { kas: 'uzliejo', bega: 'ne', is_kur: 'butas', uzliejimo_data: '2026-12-10', draustas: 'ne' };
  it.each([['iranga', /net tada, jei nesate/, /pagal bendras taisykles|atsuktas vanduo/], ['ciaupas', /atsuktas vanduo/, /6\.266/], ['nezinau', /6\.266[\s\S]*pagal bendras taisykles/, /atsuktas vanduo/]])('pretenzija: %s', (kas_virsuje, yra, nera) => {
    const t = dok(plan('kaimynas', { ...a, kas_virsuje }), 'pretenzija').tekstas;
    expect(t).toMatch(yra);
    expect(t).not.toMatch(nera);
  });
  it('antras raštas atsako į „aš nekaltas“, tylinčiam šito nerašo', () => {
    const t = (atsakas: string, kas_virsuje = 'iranga') => dok(plan('kaimynas', { ...a, kas_virsuje, atsakas, atsakas_data: '2026-12-20' }), 'antras-rastas').tekstas;
    expect(t('atsisake')).toContain('buto savininkas atsako ir be kaltės (Civilinio kodekso 6.266 straipsnio 1 dalis)');
    expect(t('atsisake', 'ciaupas')).toContain('Atsuktas čiaupas yra neatsargumas');
    expect(t('tyli')).not.toContain('be kaltės');
  });
  it('sena byla be naujo atsakymo grįžta į klausimą, o ne lūžta', () => {
    expect(sudarykPlana(d.situacijos.find((s) => s.id === 'kaimynas')!, a, d, DABAR)).toBeUndefined();
  });
});
