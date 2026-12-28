import { busenaDabar } from '../src/variklis/terminai.ts';
import { sodrosIsmoka } from '../src/variklis/islaikymas.ts';
import { arDirba, vilniausMinutes } from '../src/variklis/darbolaikas.ts';
import { describe, expect, it } from 'vitest';
import { ikelkDuomenis } from '../irankiai/duomenys.ts';
import { sudarykPlana, type Planas } from '../src/variklis/planas.ts';
import { pridekDienu } from '../src/variklis/datos.ts';
import { kaipTekstas, trukstami, uzpildyk } from '../src/variklis/dokumentas.ts';
import { padetis, visiKeliai } from '../src/variklis/medis.ts';
import type { Atsakymai } from '../src/variklis/tipai.ts';

const duomenys = ikelkDuomenis();
const DABAR = '2026-12-28';
const plan = (id: string, a: Atsakymai, dabar = DABAR, atsakyta = dabar) => sudarykPlana(duomenys.situacijos.find((s) => s.id === id)!, a, duomenys, atsakyta, dabar)!;
const dok = (p: Planas, id: string, r: Record<string, string> = {}) => {
  const d = p.dokumentai.find((x) => x.id === id)!;
  return { d, tekstas: kaipTekstas(uzpildyk(d, r, p.atsakymai, p.pabaigosId, duomenys.teiginiai, DABAR)) };
};
const visi = (p: Planas) => Object.values(p.veiksmai).flat();
const ATL = { kaip: 'valia', kada: '2026-11-24', pradzia_darbo: '2020-01-06', apsauga: 'vaikas3', paskutine: '2026-12-31', tikslas: 'gincyti' };

describe('U1: veiksmas stovi ten, kur liepia jo terminas', () => {
  it('atleido, paskutinė diena šiandien: prašymas komisijai pirmas', () => {
    const p = plan('atleido', { ...ATL, paskutine: '2026-11-28' });
    expect(p.terminai[0]!.rezultatas!.data).toBe(DABAR);
    expect(p.veiksmai.dabar[0]!.id).toBe('dgk');
    expect(p.veiksmai.dabar[0]!.pastaba).toContain('šiandien');
  });
  it('tas pats išsaugotas planas persirikiuoja artėjant terminui', () => {
    const kur = (dabar: string) => { const p = plan('atleido', { ...ATL, paskutine: '2026-11-28' }, dabar, '2026-11-25'); return (['dabar', 'siandien', 'savaite', 'veliau'] as const).find((k) => p.veiksmai[k].some((v) => v.id === 'dgk')); };
    expect(['2026-11-25', '2026-12-24', '2026-12-25', '2026-12-27', '2026-12-28', '2027-01-05'].map(kur)).toEqual(['savaite', 'savaite', 'siandien', 'dabar', 'dabar', 'dabar']);
  });

  // Kiekvienas visų situacijų terminas: atsakymų datos parenkamos taip, kad iki jo liktų n dienų.
  for (const s of duomenys.situacijos) {
    it(`${s.id}: visi terminai su −1, 0, 1, 3 ir 10 likusių dienų`, () => {
      const patikrinti = new Set<string>(), matyti = new Set<string>();
      for (const kelias of visiKeliai(s, '2026-12-01')) {
        const bazinis = sudarykPlana(s, kelias, duomenys, DABAR, DABAR)!;
        // Tie patys terminai ir tie patys veiksmai toje pačioje pabaigoje: antrą kartą tikrinti nėra ko.
        const raktas = JSON.stringify([bazinis.pabaigosId, bazinis.bukle, bazinis.terminai.map((t) => [t.aprasas.id, t.rezultatas?.data]), Object.values(bazinis.veiksmai).map((x) => x.map((v) => v.id))]);
        if (matyti.has(raktas)) continue;
        matyti.add(raktas);
        for (const t of bazinis.terminai) {
          const veiksmai = visi(bazinis).filter((v) => v.iki?.includes(t.aprasas.id));
          if (t.tipas !== 'data') continue;
          if (!t.aprasas.kito) expect(veiksmai.length, `${s.id}: terminas „${t.aprasas.id}“ be veiksmo (${JSON.stringify(kelias)})`).toBeGreaterThan(0);
          for (const n of [-1, 0, 1, 3, 10]) {
            const dabar = pridekDienu(t.rezultatas!.data, -n);
            const p = sudarykPlana(s, kelias, duomenys, DABAR, dabar)!;
            for (const v of veiksmai) {
              const artimiausias = p.terminai.find((x) => x.tipas === 'data' && v.iki!.includes(x.aprasas.id))!;
              if (artimiausias.aprasas.id !== t.aprasas.id || p.bukle === 'laukia') continue;
              const kur = (Object.keys(p.veiksmai) as (keyof Planas['veiksmai'])[]).find((k) => p.veiksmai[k].some((x) => x.id === v.id))!;
              const laukiama = n <= 1 || (v.kada === 'dabar') ? 'dabar' : n <= 3 ? 'siandien' : v.kada;
              expect(kur, `${s.id}/${v.id}, liko ${n}`).toBe(laukiama);
              if (n <= 1 && !p.pavojus) expect(p.veiksmai.dabar[0]!.iki, `${s.id}/${v.id}, liko ${n}`).toBeDefined();
              patikrinti.add(`${t.aprasas.id}:${n}`);
            }
          }
        }
      }
      if (s.terminai.some((t) => !t.kito)) expect(patikrinti.size).toBeGreaterThan(0);
    }, 90_000);
  }
});

describe('U2: praėjęs terminas neatbaido', () => {
  const yra = plan('atleido', { ...ATL, kada: '2026-12-17', paskutine: '2027-01-15' });
  const skubu = plan('atleido', { ...ATL, kada: '2026-10-20', paskutine: '2026-11-28' });
  const praejo = plan('atleido', { ...ATL, kada: '2026-09-28', paskutine: '2026-09-30' });
  it('trys būsenos, trys antraštės', () => {
    expect([yra, skubu, praejo].map((p) => p.bukle)).toEqual(['yra', 'skubu', 'praejo']);
    expect(new Set([yra, skubu, praejo].map((p) => p.antraste)).size).toBe(3);
    expect([skubu, praejo].map((p) => p.veiksmai.dabar[0]!.id)).toEqual(['dgk', 'dgk']);
  });
  it('mėnuo skaičiuojamas nuo atleidimo, ne nuo įspėjimo (VDI)', () => {
    const iki = (a: Atsakymai) => plan('atleido', { ...ATL, ...a }).terminai.find((t) => t.aprasas.id === 'dgk')!.rezultatas!.data;
    expect(iki({ kada: '2026-10-20', paskutine: '2026-12-31' })).toBe('2027-02-01');
    expect(iki({ kada: '2026-12-10', paskutine: '2026-12-03' })).toBe('2027-01-11');
    expect(iki({ kada: '2026-12-10', paskutine: 'nezinau' })).toBe('2027-01-11');
  });
  it('prašymas atnaujinti terminą atsiranda tik praėjus', () => {
    for (const p of [praejo]) {
      const { d, tekstas } = dok(p, 'dgk-prasymas', { velavimas: 'Gulėjau ligoninėje' });
      expect(trukstami(d, {}).map((l) => l.id)).toContain('velavimas');
      expect(tekstas).toMatch(/1\. Atnaujinti terminą kreiptis į komisiją \(Darbo kodekso 220 straipsnio 2 dalis\), nes .*Gulėjau ligoninėje\.\n/);
    }
    const { d, tekstas } = dok(yra, 'dgk-prasymas', { velavimas: 'sena reikšmė' });
    expect(d.laukai.some((l) => l.id === 'velavimas')).toBe(false);
    expect(tekstas).not.toMatch(/tnaujinti|praleidau|sena reikšmė/);
  });
});

describe('U3: DGK prašymo rekvizitai (DK 223 str. 2 d.)', () => {
  const p = plan('atleido', { ...ATL, kaip: 'nera_darbo', apsauga: 'ne' });
  it('trūkstant bet kurio privalomo punkto „Viskas įrašyta“ nerodoma', () => {
    const truksta = trukstami(p.dokumentai.find((d) => d.id === 'dgk-prasymas')!, {}).map((l) => l.id);
    for (const id of ['vardas', 'adresas', 'telefonas', 'asmens_kodas', 'saskaita', 'darbdavys', 'darbdavio_kodas', 'darbdavio_adresas', 'grizti']) expect(truksta).toContain(id);
    const n = plan('nesumokejo', { padetis: 'dirbu', kiek: 'maziau2', diena: '2026-12-10', prasei: 'laukiu' });
    expect(trukstami(n.dokumentai.find((d) => d.id === 'dgk-prasymas')!, {}).map((l) => l.id)).toEqual(expect.arrayContaining(['telefonas', 'asmens_kodas', 'saskaita', 'darbdavio_kodas']));
  });
  it('šalys, skyriai ir reikalavimas pagal pasirinkimą', () => {
    const r = { vardas: 'Vardenė Pavardenė', asmens_kodas: '00000000000', telefonas: '+370 600 00000', darbdavys: 'UAB „Pavyzdys“', darbdavio_kodas: '000000000' };
    const t = dok(p, 'dgk-prasymas', { ...r, grizti: 'ne' }).tekstas;
    for (const x of ['Ieškovas (-ė): Vardenė Pavardenė', 'Asmens kodas arba gimimo data: 00000000000', 'Tel. +370 600 00000', 'Atsakovas: UAB „Pavyzdys“, juridinio asmens kodas 000000000', 'APLINKYBĖS', 'REIKALAVIMAS', 'priteisti kompensaciją']) expect(t).toContain(x);
    expect(dok(p, 'dgk-prasymas', { ...r, grizti: 'taip' }).tekstas).toMatch(/\d\. Grąžinti mane į darbą, o jei tai neįmanoma, priteisti kompensaciją/);
  });
  it('asmens kodas pažymėtas kaip nesaugomas visuose dokumentuose', () => {
    for (const s of duomenys.situacijos) for (const d of s.dokumentai) for (const l of d.laukai) if (/asmens.*kodas/i.test(l.etikete)) expect(l.nesaugoti, `${s.id}/${d.id}/${l.id}`).toBe(true);
  });
});

describe('U5, U8, U9: apsaugos ir pagrindai', () => {
  const su = (kaip: string, apsauga: string, kada = '2026-12-17') => plan('atleido', { ...ATL, kaip, apsauga, kada });
  const ids = (p: Planas) => visi(p).map((v) => v.id);
  it('nėščia, augina ketverių metų vaiką ir serga: matomos visos apsaugos ir trigubas įspėjimas', () => {
    const p = su('nera_darbo', 'nestumas,vaikas14,sergu');
    expect(ids(p)).toEqual(expect.arrayContaining(['apsauga-nestumas', 'ispejo-velai', 'apsauga-sergu']));
    expect(visi(p).find((v) => v.id === 'ispejo-velai')!.tekstas).toBe('Įspėjo 78 dienomis per vėlai. Tau priklausė trijų mėnesių įspėjimas: turėjo įspėti iki 2026 m. rugsėjo 30 d., o įspėjo 2026 m. gruodžio 17 d.');
    expect(dok(p, 'dgk-prasymas').tekstas).toContain('Man priklausė trijų mėnesių įspėjimas (Darbo kodekso 57 straipsnio 7 dalis). Įspėti turėjo iki 2026 m. rugsėjo 30 d., o įspėjo 2026 m. gruodžio 17 d., tai yra 78 dienomis per vėlai.');
  });
  it('vaikas iki 3 metų reiškia ir trigubą įspėjimą, 2–5 metai iki pensijos – dvigubą', () => {
    expect(ids(su('nera_darbo', 'vaikas3', 'nezinau'))).toContain('apsauga-ilgesnis');
    expect(ids(su('nera_darbo', 'pensija5', 'nezinau'))).toContain('apsauga-dvigubas');
  });
  it('61 str. 3 d. argumentas naudojamas tik su tinkamu pagrindu', () => {
    const VAIKAS = 'Atleidimo metu auginau vaiką iki 3 metų, todėl', ATOSTOGOS = 'priežiūros atostogos, todėl darbdavio valia';
    const t = (kaip: string, a: string) => dok(su(kaip, a), 'dgk-prasymas').tekstas;
    expect(t('nera_darbo', 'vaikas3')).toContain(VAIKAS);
    for (const kaip of ['valia', 'kalte', 'isbandymas', 'neaisku']) expect(t(kaip, 'vaikas3'), kaip).not.toContain(VAIKAS);
    expect(t('neaisku', 'vaikas3')).toContain('Prašau patikrinti, ar dėl to');
    expect(ids(su('valia', 'vaikas3'))).not.toContain('apsauga-vaikas');
    expect(t('valia', 'vaikas3')).not.toContain(ATOSTOGOS);
    expect(t('valia', 'vaikas3,tevystes')).toContain(ATOSTOGOS);
  });
  it('valstybės įstaiga: argumentas prašyme tik pažymėjus', () => {
    const p = su('valia', 'ne');
    expect(ids(p)).toContain('valstybes');
    expect(dok(p, 'dgk-prasymas', { valstybes: 'taip' }).tekstas).toContain('Darbo kodekso 59 straipsnio 1 dalis');
    expect(dok(p, 'dgk-prasymas').tekstas).not.toContain('savivaldybės įstaiga');
    expect(dok(su('kalte', 'ne'), 'dgk-prasymas', { valstybes: 'taip' }).tekstas).not.toContain('savivaldybės įstaiga');
  });
});

describe('U4, U7, U11, U13: pardavėjas', () => {
  const BAZE = { kur: 'internetu', kas_internetu: 'persigalvojau', gavimo_data: '2026-12-20', rasei_atsisakymas: 'taip' };
  const g = (rasymo_data: string, atsake: string, dabar = DABAR) => plan('pardavejas', { ...BAZE, rasymo_data, atsake }, dabar);
  const kur = (p: Planas, id: string) => (Object.keys(p.veiksmai) as (keyof Planas['veiksmai'])[]).find((k) => p.veiksmai[k].some((v) => v.id === id));
  it('vakar parašyta, pardavėjas tyli: laukti, tarnyba tik vėliau', () => {
    const p = g('2026-12-27', 'tyli');
    expect(p.bukle).toBe('laukia');
    expect(p.antraste).toBe('Palauk atsakymo iki 2027 m. sausio 11 d.');
    expect(kur(p, 'vvtat')).toBe('veliau');
    expect(p.veiksmai.veliau.find((v) => v.id === 'vvtat')!.pastaba).toContain('2027 m. sausio 11 d.');
    expect(p.terminai.find((t) => t.aprasas.id === 'grazinti-pinigus')!.rezultatas!.data).toBe('2027-01-11');
  });
  it('pažadėjo, bet 14 dienų nepraėjo: taip pat laukti', () => expect(kur(g('2026-12-27', 'pazadejo'), 'vvtat')).toBe('veliau'));
  it('atsisakė: į tarnybą iškart', () => {
    const p = g('2026-12-27', 'atsisake');
    expect(p.antraste).toBe('Kreipkis nemokamos pagalbos dėl ginčo');
    expect([kur(p, 'vvtat-iskart'), kur(p, 'vvtat')]).toEqual(['siandien', undefined]);
  });
  it('tylėjo daugiau nei 14 dienų: kreiptis', () => {
    for (const p of [g('2026-12-01', 'tyli'), g('2026-12-27', 'tyli', '2027-01-12')]) expect([p.bukle, kur(p, 'vvtat')]).toEqual(['yra', 'savaite']);
  });
  it('kitoje ES šalyje laukimas galioja ir Europos centrui', () => expect(kur(plan('pardavejas', { ...BAZE, kur: 'es', rasymo_data: '2026-12-27', atsake: 'tyli' }), 'ecc')).toBe('veliau'));
  it('ne ES parduotuvė: platforma ir bankas, jokio pažado dėl VVTAT ar ECC', () => {
    const p = plan('pardavejas', { kur: 'toli' });
    expect(visi(p).map((v) => v.kur)).toEqual(expect.arrayContaining(['bankas']));
    expect(visi(p).some((v) => v.kur === 'ecc' || v.kur === 'vvtat')).toBe(false);
    expect(p.teiginiai.map((t) => t.id)).not.toContain('pardavejas-kita-es-salis');
  });
  it('apie gedimą pranešti per 2 mėnesius', () => {
    const b = (d: string, dabar = d) => plan('pardavejas', { kur: 'parduotuveje', kas_parduotuveje: 'brokas', preke_gauta: 'nezinau', pastebejo_data: d, rasei_brokas: 'ne' }, dabar);
    const data = (p: Planas) => p.terminai.find((t) => t.aprasas.id === 'pranesti')!.rezultatas!.data;
    expect([data(b('2026-12-31')), data(b('2026-10-31'))]).toEqual(['2027-03-01', '2026-12-31']);
    const velu = b('2026-09-01', DABAR);
    expect(velu.antraste).toContain('Parašyk pretenziją šiandien');
    expect(velu.terminai.find((t) => t.aprasas.id === 'pranesti')!.aprasas.praleidus).toContain('turi įrodyti pardavėjas');
    expect(dok(b('2026-12-20'), 'pretenzija', { pastebejau: '2026-12-20' }).tekstas).toContain('Gedimą pastebėjau 2026 m. gruodžio 20 d.');
  });
  it('prašymas tarnybai: privalomi duomenys ir kad ginčas nenagrinėjamas kitur', () => {
    const p = g('2026-12-01', 'atsisake');
    const { d, tekstas } = dok(p, 'prasymas-vvtat', { reikalauju: '59,90', kitur: 'ne', atsakymas: 'Per vėlu' });
    expect(trukstami(d, {}).map((l) => l.id)).toEqual(expect.arrayContaining(['telefonas', 'adresas', 'buveine', 'reikalauju', 'kitur']));
    for (const x of ['Reikalavimo suma: 59,90', 'Šis ginčas nėra nagrinėjamas teisme ar kitoje institucijoje.', 'Pardavėjas atsisakė. Jo atsakymas: Per vėlu.']) expect(tekstas).toContain(x);
    expect(dok(g('2026-12-01', 'tyli'), 'prasymas-vvtat').tekstas).toContain('Pardavėjas mano prašymo iki šiol neįvykdė.');
  });
});

describe('U12: būsenos', () => {
  it('atleidimo plane „pasitikrink“ žymų mažiau nei pusė', () => {
    const v = visi(plan('atleido', { ...ATL, kaip: 'nera_darbo' }));
    const geltoni = v.filter((x) => x.teiginiai?.some((id) => duomenys.teiginiai[id]!.busena !== 'patikrinta'));
    expect(geltoni.length, geltoni.map((x) => x.id).join()).toBeLessThan(v.length / 2);
  });
  it('nė viena nuoroda neveda į svetaines, kurių nusprendėme necituoti', () => {
    for (const t of Object.values(duomenys.teiginiai)) expect(t.nuoroda ?? '', t.id).not.toMatch(/temidy|infolex|lrvalstybe/);
  });
});

describe('U14: sukčiai ir Europos Sąjungos teismo byla C-70/25', () => {
  const visiDok = (p: Planas) => p.dokumentai.map((x) => dok(p, x.id).tekstas).join('\n');
  it('nepatvirtintas mokėjimas: byla yra ir skunde bankui, ir Lietuvos bankui', () => {
    const p = plan('sukciai', { kas: 'ne_as', kada_ne_as: '2026-12-20', bankas_ne_as: 'atsisake', skundo_data: '2026-12-21' });
    for (const id of ['pretenzija-bankui', 'kreipimasis-lb']) expect(dok(p, id).tekstas, id).toContain('C-70/25');
    expect(dok(p, 'pretenzija-bankui').tekstas).toContain('ne vėliau kaip iki kitos darbo dienos pabaigos');
  });
  it('pats pervedė: bylos niekur nėra', () => {
    for (const a of [{ bankas_pats: 'atsisake', skundo_data: '2026-12-21' }, { bankas_pats: 'nesikreipiau' }] as Record<string, string>[]) {
      const p = plan('sukciai', { kas: 'pats', kada_pats: '2026-12-20', ...a });
      expect(visiDok(p)).not.toContain('C-70/25');
      expect(p.teiginiai.map((t) => t.id)).not.toContain('sukciai-teismas-c70');
    }
  });
});

it('U15: panaikintos palikimo taisyklės duomenyse nebėra', () => {
  for (const t of Object.values(duomenys.teiginiai)) {
    expect(`${t.straipsnis}`, t.id).not.toMatch(/5\.50 str\. 4 d/);
    expect(t.teiginys, t.id).not.toContain('kai tau atsirado teisė paveldėti');
  }
  expect(JSON.stringify(duomenys.situacijos.find((s) => s.id === 'mirtis'))).not.toContain('kiti atsisakė');
});

describe('U16: apsaugotos dienos', () => {
  it.each([['atjungs', 'parama'], ['atjunge', 'parama_a']])('%s: straipsnis rašte tik gaunant paramą', (beda, kl) => {
    const p = (x: string) => plan('saskaita', { beda, ispejimo_data: '2026-12-20', [kl]: x });
    expect(dok(p('taip'), 'dalimis').tekstas).toContain('Elektros energetikos įstatymo 52 straipsnio 2 punktas');
    expect(dok(p('ne'), 'dalimis').tekstas).not.toContain('Elektros energetikos');
    expect(p('ne').teiginiai.map((t) => t.id)).not.toContain('saskaita-elektra-ziema-sventes');
  });
});

describe('U17: bauda', () => {
  it('vairavo kitas: 30 kalendorinių dienų nuo išsiuntimo ir paruoštas pranešimas', () => {
    const p = plan('bauda', { kas: 'valstybe', ka_gavai: 'protokolas', kaip_gavai: 'atsiunte', protokolo_data: '2026-12-01', kodel_protokolas: 'ne_as' });
    expect(p.terminai.map((t) => [t.aprasas.id, t.rezultatas?.data])).toEqual([['vairavo-kitas', '2026-12-31']]);
    expect(p.veiksmai.siandien.find((v) => v.id === 'vairavo-kitas')!.dokumentas).toBe('vairavo-kitas');
    expect(p.dokumentai.find((d) => d.id === 'vairavo-kitas')!.laukai.filter((l) => l.nesaugoti).map((l) => l.id)).toEqual(['vairuotojas', 'vairuotojo_kodas', 'vairuotojo_adresas', 'pazymejimas']);
  });
  it('skunde yra visi privalomi dalykai ir nėra klaidingo 621 straipsnio', () => {
    const p = plan('bauda', { kas: 'valstybe', ka_gavai: 'nutarimas', nutarimo_data: '2026-12-20', nutarimo_gavau: '2026-12-21', kodel_nutarimas: 'klaida' });
    const { d, tekstas } = dok(p, 'skundas', { teismas: 'Vilniaus miesto apylinkės teismas', istaiga: 'Kelių policija', numeris: '12345678901', data: '2026-12-20' });
    for (const x of ['Vilniaus miesto apylinkės teismas', 'Per: Kelių policija', 'ROIK 12345678901', 'Panaikinti nutarimą ir nutraukti bylą.']) expect(tekstas).toContain(x);
    expect(tekstas).not.toMatch(/62[1-4] str/);
    expect(trukstami(d, {}).map((l) => l.id)).toContain('numeris');
    expect(duomenys.teiginiai['bauda-skundas-20d']!.straipsnis).toBe('623 str.');
  });
});

describe('U18: nenukeliama diena, kai įstaiga nedirba', () => {
  const t = (mirties_data: string, dabar = DABAR) => plan('mirtis', { kada: 'anksciau', mirties_data, rupestis: 'palikimas', skolos: 'ne' }, dabar).terminai.find((x) => x.aprasas.id === 'palikimas')!.rezultatas!;
  it('sekmadienis: kviečiame penktadienį, tikra data lieka', () => expect(t('2026-12-14')).toMatchObject({ data: '2027-03-12', pradine: '2027-03-14', anksciau: true }));
  it('trečiadienis: be pakeitimo', () => { expect(t('2026-12-24').data).toBe('2027-03-24'); expect(t('2026-12-24').anksciau).toBeUndefined(); });
  it('penktadienis jau praėjo, bet terminas dar ne: rodome tikrą datą', () => expect(t('2026-12-14', '2027-03-13').data).toBe('2027-03-14'));
});

describe('laukimas ir kitose situacijose', () => {
  it('aikštelė, sąskaita ir depozitas: tylint laukiame, atsisakius ne', () => {
    const poros = [
      ['bauda', { kas: 'privati', aiksteles_data: '2026-12-20' }, 'rasei_aikstelei', '2027 m. sausio 4 d.'],
      ['saskaita', { beda: 'klaida', uz_ka: 'elektra', rasei_data: '2026-12-10' }, 'ar_rasei', '2027 m. sausio 11 d.'],
    ] as const;
    for (const [s, a, kl, data] of poros) {
      expect(plan(s, { ...a, [kl]: 'tyli' }).antraste).toBe(`Palauk atsakymo iki ${data}`);
      expect(plan(s, { ...a, [kl]: 'atsisake' }).bukle).not.toBe('laukia');
    }
    const dep = (nuomotojas: string, priezastis: string) => plan('depozitas', { issikraustei: 'taip', nuomotojas, priezastis, rasei: 'taip', reikalavimo_data: '2026-12-24' });
    expect(dep('zmogus', 'tyli').antraste).toBe('Palauk iki 2026 m. gruodžio 31 d.');
    expect(dep('imone', 'tyli').antraste).toBe('Palauk iki 2027 m. sausio 7 d.');
    expect(dep('imone', 'zala').bukle).not.toBe('laukia');
  });
});

describe('raštai, kai kita pusė tyli', () => {
  it.each([
    ['bauda', 'prasymas-vvtat', 'rasei_aikstelei', { kas: 'privati', aiksteles_data: '2026-12-01' }, 'Įmonės atsakymas'],
    ['saskaita', 'vert', 'ar_rasei', { beda: 'klaida', uz_ka: 'elektra', rasei_data: '2026-11-10' }, 'Įmonės atsakymas'],
  ])('%s: atsakymo prie priedų nėra', (s, dokId, kl, a, priedas) => {
    const priedai = (x: string) => { const p = plan(s, { ...a, [kl]: x }); return uzpildyk(p.dokumentai.find((d) => d.id === dokId)!, {}, p.atsakymai, p.pabaigosId, duomenys.teiginiai, DABAR).priedai; };
    expect(priedai('atsisake')).toContain(priedas);
    expect(priedai('tyli')).not.toContain(priedas);
  });
});

describe('U21: apie terminą dokumentas rašo tik tai, kas tiesa', () => {
  const TERM = /tnaujinti|praleidau|nepraleistas/;
  it('atleidimas: laiko yra, ginčytina, praėjo', () => {
    const t = (kada: string, paskutine: string) => dok(plan('atleido', { ...ATL, kada, paskutine }), 'dgk-prasymas', { velavimas: 'Gulėjau ligoninėje' }).tekstas;
    expect(t('2026-12-17', '2027-01-15')).not.toMatch(TERM);
    const g = t('2026-11-20', '2026-12-21');
    expect(g).toContain('Šį prašymą teikiu nepraėjus mėnesiui nuo darbo santykių pasibaigimo dienos (2026 m. gruodžio 21 d.), todėl laikau, kad terminas nepraleistas.');
    expect(g).toContain('Jei komisija manytų, kad terminą skaičiuoti reikia nuo įspėjimo dienos, atnaujinti terminą (Darbo kodekso 220 straipsnio 2 dalis).');
    expect(g).not.toContain('praleidau');
    expect(t('2026-09-01', '2026-10-01')).toContain('nes jį praleidau dėl svarbios priežasties: Gulėjau ligoninėje.');
  });
  it('bauda: laiko yra, ginčytina, praėjo; abi datos', () => {
    const p = (nutarimo_data: string, nutarimo_gavau: string) => plan('bauda', { kas: 'valstybe', ka_gavai: 'nutarimas', nutarimo_data, nutarimo_gavau, kodel_nutarimas: 'klaida' });
    const t = (a: string, b: string) => dok(p(a, b), 'skundas', { data: a, gavau: b === 'nezinau' ? '' : b, velavimas: 'Sirgau' }).tekstas;
    expect(p('2026-12-10', '2026-12-14').terminai.find((x) => x.aprasas.id === 'skundas')!.rezultatas!.data).toBe('2026-12-30');
    const yra = t('2026-12-10', '2026-12-14');
    expect(yra).toMatch(/Nutarimą 2026 m\. gruodžio 10 d\. priėmė[\s\S]*Nutarimą gavau 2026 m\. gruodžio 14 d\./);
    expect(yra).not.toMatch(TERM);
    expect(t('2026-12-10', 'nezinau')).not.toContain('gavau');
    const g = t('2026-12-03', '2026-12-12');
    expect(g).toContain('Nuo jos gavimo dienos 20 dienų terminas nepraėjo');
    expect(g).not.toContain('praleidau');
    expect(p('2026-12-03', '2026-12-12').bukle).toBe('skubu');
    expect(t('2026-11-01', '2026-11-10')).toContain('nes jį praleidau dėl svarbios priežasties: Sirgau.');
  });
  it('antstolis ir teismo įsakymas: prašymas atnaujinti tik praėjus', () => {
    const an = duomenys.situacijos.find((s) => s.id === 'antstolis')!;
    for (const [pab, id] of [['nesutinku', 'skundas'], ['saskaita', 'skundas'], ['isakymas', 'priestaravimai']] as const) {
      for (const [data, turi] of [['2026-12-20', false], ['2026-11-01', true]] as const) {
        const a = visiKeliai(an, data).find((x) => sudarykPlana(an, x, duomenys, DABAR)!.pabaigosId === pab && Object.values(x).includes(data))!;
        const { tekstas } = dok(plan('antstolis', a), id, { velavimas: 'Sirgau' });
        expect(TERM.test(tekstas), `${pab} ${data}`).toBe(turi);
      }
    }
  });
});

describe('U22, U23, U28: suskaičiuota įrašoma, praėję žingsniai slepiami', () => {
  const p = (a: Atsakymai) => plan('atleido', { ...ATL, kaip: 'nera_darbo', apsauga: 'vaikas14', ...a });
  const t = (a: Atsakymai) => dok(p(a), 'dgk-prasymas').tekstas;
  it('įspėjimas: per vėlai, laiku, nežinoma', () => {
    expect(t({ kada: '2026-11-20', paskutine: '2026-12-21' })).toContain('Man priklausė trijų mėnesių įspėjimas (Darbo kodekso 57 straipsnio 7 dalis). Įspėti turėjo iki 2026 m. rugsėjo 21 d., o įspėjo 2026 m. lapkričio 20 d., tai yra 60 dienų per vėlai.');
    expect(t({ kada: '2026-09-01', paskutine: '2026-12-21' })).not.toMatch(/įspėjimas \(|turėjo įspėti/);
    expect(t({ kada: 'nezinau', paskutine: '2026-12-21' })).toContain('Prašau patikrinti, ar tai padarė.');
    expect(t({ kada: '2026-11-20', paskutine: '2026-12-21' })).not.toContain('KITI PRAŠYMAI');
  });
  it('jau nedirba ir dar dirba – skirtingi žingsniai', () => {
    const ids = (paskutine: string) => visi(p({ kada: '2026-11-20', paskutine })).map((v) => v.id);
    expect(ids('2026-12-21')).toEqual(expect.arrayContaining(['patikrink-pinigus-jau', 'uzt-jau']));
    for (const x of ['patikrink-pinigus', 'uzt', 'nepasirasyk-ko-nesutinki']) { expect(ids('2026-12-21')).not.toContain(x); expect(ids('2027-01-15')).toContain(x); }
  });
  it('praėjusio termino veiksme nebelieka „per 1 mėnesį“', () => {
    for (const s of duomenys.situacijos) for (const v of s.veiksmai) if (v.iki && s.terminai.some((t) => v.iki!.includes(t.id) && v.tekstas.includes(`{t:${t.teiginys}}`))) expect(v.praejus, `${s.id}/${v.id}`).toBeTruthy();
  });
  it('dėl kaltės išmoka po 3 mėnesių, kitur to nėra', () => {
    const k = p({ kaip: 'kalte', kada: '2026-12-20', paskutine: '2026-12-21' });
    expect(k.terminai.find((x) => x.aprasas.id === 'ismoka-kalte')!.rezultatas!.data).toBe('2027-03-28');
    const n = p({ kada: '2026-12-20', paskutine: '2026-12-21' });
    expect(JSON.stringify(n.veiksmai) + n.terminai.length).not.toContain('po 3 mėnesių nuo registracijos');
  });
});

describe('U33: atsakius kitai pusei pirmo žingsnio terminas nebegąsdina', () => {
  // Kiekviena situacija atskirai: visos kartu perkrautoje mašinoje nebetelpa į laiko limitą.
  let kiek = 0;
  it.each(duomenys.situacijos.map((s) => [s.id, s] as const))('%s: antro žingsnio planuose tik savi arba tebegaliojantys terminai', (_, s) => {
    for (const data of ['2025-06-01', '2026-10-05', '2026-12-10']) for (const a of visiKeliai(s, data)) {
      if (!padetis(s, a)!.pabaiga.etapas) continue;
      const p = plan(s.id, a);
      kiek++;
      const kur = `${s.id} ${p.padetis.pagrindas} → ${p.pabaigosId} ${JSON.stringify(a)}`;
      for (const t of p.terminai) {
        const savas = (t.aprasas.kai?.pabaiga as string[] | undefined)?.includes(p.pabaigosId);
        expect(savas || t.aprasas.lieka?.includes(p.padetis.pagrindas), `${kur}: ${t.aprasas.id}`).toBeTruthy();
      }
      if (/praėj|praeiti|baigiasi/.test(p.antraste)) expect(p.terminai.some((t) => p.padetis.pabaiga.terminas?.includes(t.aprasas.id)), `${kur}: ${p.antraste}`).toBe(true);
    }
  }, 90_000);
  it('antro žingsnio planų patikrinta daug', () => expect(kiek).toBeGreaterThan(300));
  it('draudikas tyli: rodomas tik metų terminas', () => {
    const a = visiKeliai(duomenys.situacijos.find((s) => s.id === 'eismo-ivykis')!, '2026-12-01').find((x) => plan('eismo-ivykis', x).pabaigosId === 'pranesk')!;
    const p = plan('eismo-ivykis', { ...a, atsakas: 'tyli', atsakas_data: '2026-12-10' });
    expect(p.antraste).not.toMatch(/praėjo/);
    // `kito` – kiek laiko dar turi draudikas: žmogus tik laukia.
    expect(p.terminai.filter((t) => !t.aprasas.kito).map((t) => [t.aprasas.id, t.rezultatas?.data])).toEqual([['pretenzija', '2027-12-01']]);
  });
  it('po kreipimosi į komisiją nebeprašoma kreiptis į komisiją', () => {
    const p = plan('atleido', { ...ATL, atsakas: 'atsisake', atsakas_data: '2026-12-20' });
    expect(p.pabaigosId).toBe('komisijoje');
    expect(p.terminai).toEqual([]);
    expect(visi(p).some((v) => v.id === 'dgk')).toBe(false);
  });
  it('mirties kelyje pašalpos prašymas antrą kartą nesiūlomas, o palikimo laikas lieka', () => {
    const s = duomenys.situacijos.find((x) => x.id === 'mirtis')!;
    const a = visiKeliai(s, '2026-12-14').find((x) => plan('mirtis', x).pabaigosId === 'laidotuves')!;
    const p = plan('mirtis', { ...a, atsakas: 'atsisake', atsakas_data: '2026-12-20' });
    expect(p.terminai.map((t) => t.aprasas.id)).toEqual(['skundas_lagk-iki', 'palikimas']);
    expect(p.dokumentai[0]!.id).toBe('skundas-istaigai');
    expect(visi(p).filter((v) => v.dokumentas === 'pasalpa')).toEqual([]);
  });
});

describe('U35: terminas rašte pasakomas tiksliai', () => {
  const NUO = { ...ATL, kada: '2026-10-20', paskutine: '2026-11-27', apsauga: 'ne' };
  it('mėnuo baigėsi sekmadienį, prašymas pirmadienį', () => {
    const p = plan('atleido', NUO), { tekstas } = dok(p, 'dgk-prasymas');
    expect(p.terminai[0]!.rezultatas!.data).toBe(DABAR);
    expect(tekstas).toContain('baigėsi ne darbo dieną, 2026 m. gruodžio 27 d. Todėl prašymą teikiu artimiausią darbo dieną.');
    expect(tekstas).not.toContain('nepraėjus mėnesiui');
  });
  it('tą pačią dieną, kai terminas dar nesibaigęs, sakinio nėra', () => expect(dok(plan('atleido', NUO, '2026-12-23'), 'dgk-prasymas').tekstas).not.toContain('ne darbo dieną'));
  it('bauda: išsiuntimo data nežinoma, skaičiuojama nuo gavimo ir tai pasakoma', () => {
    const p = plan('bauda', { kas: 'valstybe', ka_gavai: 'nutarimas', nutarimo_data: '2026-12-10', nutarimo_gavau: '2026-12-16', kodel_nutarimas: 'klaida' }, '2027-01-02');
    const t = p.terminai.find((x) => x.aprasas.id === 'skundas')!;
    expect([t.rezultatas!.data, t.gincytina]).toEqual(['2027-01-05', true]);
    const { tekstas } = dok(p, 'skundas', { gavau: '2026-12-16' });
    expect(tekstas).toContain('Nutarimą gavau 2026 m. gruodžio 16 d.');
    expect(tekstas).toContain('nežinau');
    expect(tekstas).toMatch(/\d\. Jei manytumėte, kad terminas skaičiuojamas nuo ankstesnės dienos, jį atnaujinti\./);
  });
});

describe('U36: jau atleistam sakoma kaip atleistam', () => {
  const N = { kaip: 'nera_darbo', kada: '2026-12-21', pradzia_darbo: '2020-01-01', apsauga: 'nestumas', paskutine: '2026-12-21', tikslas: 'gincyti' };
  it('nėščia, atleista gruodžio 21 d., planas sausio 15 d.', () => {
    const t = visi(plan('atleido', N, '2027-01-15')).map((v) => v.tekstas).join(' ');
    expect(t).toContain('atleidimo dieną laukeisi');
    expect(t).not.toContain('Tada atleisti paprastai negali');
    expect(t).not.toContain('Patikrink, ar įspėjo laiku');
    expect(t).toMatch(/Įspėjo \d+ dien\S+ per vėlai\. Tau priklausė trijų mėnesių įspėjimas: turėjo įspėti iki 2026 m\./);
  });
  it('kol dar dirba, tekstas senas', () => expect(visi(plan('atleido', { ...N, paskutine: '2027-02-21' })).map((v) => v.tekstas).join(' ')).toContain('Pranešk darbdaviui raštu, kad laukiesi'));
  it('atleistam dėl kaltės rodoma išmokos pradžia nuo šiandien', () => {
    const a = { kaip: 'kalte', kada: '2026-12-21', pradzia_darbo: '2020-01-01', apsauga: 'ne', paskutine: '2026-12-21', tikslas: 'gincyti' };
    expect(visi(plan('atleido', a)).find((v) => v.id === 'ismoka-kalte')!.tekstas).toContain('apie 2027 m. kovo 28 d., jei užsiregistruosi šiandien');
    expect(visi(plan('atleido', a, '2027-01-04', DABAR)).find((v) => v.id === 'ismoka-kalte')!.tekstas).toContain('2027 m. balandžio 4 d.');
  });
});

describe('U38: skundas dėl įstaigos atsisakymo', () => {
  const pirmas = (id: string, pab: string, data = '2026-12-01') => visiKeliai(duomenys.situacijos.find((s) => s.id === id)!, data).find((x) => plan(id, x).pabaigosId === pab && !x.atsakas)!;
  it('savivaldybė atsisakė: 1 mėnuo, bet spėk iki penktadienio', () => {
    for (const [id, pab] of [['gime', 'gime_dirba'], ['mirtis', 'laidotuves'], ['saskaita', 'sunku']] as const) {
      const p = plan(id, { ...pirmas(id, pab), atsakas: 'atsisake', atsakas_data: '2026-12-10' });
      const t = p.terminai.find((x) => x.aprasas.id === 'skundas_lagk-iki')!;
      expect([p.pabaigosId, t.rezultatas!.data, t.rezultatas!.pradine], id).toEqual(['skundas_lagk', '2027-01-08', '2027-01-10']);
      const { d, tekstas } = dok(p, 'skundas-istaigai', { istaiga: 'Šiaulių miesto savivaldybė', istaigos_adresas: 'Gatvės g. 1', numeris: 'Nr. 5', asmens_kodas: '00000000000', ko_prasei: 'pašalpos', ka_atsake: 'Trūksta pažymos.', kodel_nesutinku: 'Pažymą pridėjau.' });
      expect(d.pavadinimas).toContain('komisijai');
      for (const x of ['Lietuvos administracinių ginčų komisijai', 'Atsakovas: Šiaulių miesto savivaldybė, Gatvės g. 1', '00000000000', 'Nr. 5', 'Panaikinti šį sprendimą', 'rašytiniu būdu', 'Skundžiamas sprendimas']) expect(tekstas).toContain(x);
    }
  });
  it('„Sodra“ atsisakė: 20 darbo dienų valdybai', () => {
    for (const [id, pab] of [['gime', 'gime_dirba'], ['nedarbas', 'prasyk'], ['islaikymas', 'sodra']] as const) {
      const p = plan(id, { ...pirmas(id, pab), atsakas: 'sodra', atsakas_data: '2026-12-10' });
      expect(p.terminai.find((x) => x.aprasas.id === 'skundas_sodra-iki')!.rezultatas!.data, id).toBe('2027-01-12');
      expect(dok(p, 'skundas-istaigai').tekstas).toContain('Valstybinio socialinio draudimo fondo valdybai');
    }
  });
  it('niekur nežadami du mėnesiai skųsti atsisakymą', () => expect(duomenys.teiginiai['lagk-terminas']!.terminas).toEqual({ kiek: 1, vienetas: 'menesiai' }));
});

describe('U26: gedimas ir garantijos laikas', () => {
  const b = (gauta: string) => plan('pardavejas', { kur: 'parduotuveje', kas_parduotuveje: 'brokas', preke_gauta: gauta, rasei_brokas: 'ne', pastebejo_data: DABAR });
  const zodziai = (p: Planas) => [p.antraste, p.santrauka, ...visi(p).flatMap((v) => [v.tekstas, ...(v.kaip ?? [])])].join(' ');
  it('iki 1 metų įrodinėja pardavėjas', () => {
    const p = b('2026-06-01');
    expect(zodziai(p)).toContain('Per pirmus metus tai turi įrodyti pardavėjas');
    expect(dok(p, 'pretenzija', { gavau: '2026-06-01' }).tekstas).toContain('laikoma, kad jis buvo jau perduodant prekę');
  });
  it('nuo 1 iki 2 metų pardavėjas atsako, bet gali tekti įrodyti tau', () => {
    for (const x of ['2025-06-01', '2024-12-28']) {
      const p = b(x);
      expect(p.santrauka, x).toContain('gali tekti įrodyti');
      expect(visi(p).map((v) => v.id)).toContain('pretenzija-brokas');
      expect(dok(p, 'pretenzija').tekstas).not.toContain('laikoma, kad');
    }
  });
  it('po 2 metų nežada, kad atsako pardavėjas', () => {
    for (const x of ['2024-06-01', '2024-12-27']) {
      const p = b(x), { d, tekstas } = dok(p, 'pretenzija', { gavau: x });
      expect(p.antraste, x).toContain('Ieškok gamintojo garantijos');
      expect(p.terminai).toEqual([]);
      expect(zodziai(p)).toContain('po 2026 m. liepos 31 d.');
      expect(tekstas).not.toMatch(/Pardavėjas atsako|Mano prašymas/);
      expect(tekstas).toContain('gamintojo arba jūsų suteikta ilgesnė garantija');
      expect(d.id).toBe('pretenzija');
    }
  });
});

describe('U29: šildymo daugiabutyje dėl skolos neatjungs', () => {
  it('daugiabutis ir nuosavas namas skiriasi', () => {
    const [d, n] = ['daugiabutis', 'namas'].map((bustas) => plan('saskaita', { beda: 'pinigai', uz_ka_p: 'sildymas', bustas })) as [Planas, Planas];
    expect(d.santrauka).toMatch(/^Daugiabutyje šildymo dėl skolos neatjungs/);
    expect(visi(d)[0]!.id).toBe('sildymo-neatjungs');
    expect(n.santrauka).not.toContain('neatjungs');
    expect(visi(n).map((v) => v.id)).toEqual(expect.arrayContaining(['sildymas-name']));
  });
  it('karšto vandens įspėjimas 12-28: ne anksčiau kaip sausio 7 d.', () => {
    const p = plan('saskaita', { beda: 'vanduo', bustas_v: 'daugiabutis', ispejimo_data_v: DABAR });
    expect(p.terminai.map((t) => t.rezultatas!.data)).toEqual(['2027-01-07']);
    expect(dok(p, 'dalimis').tekstas).toMatch(/Prašau jo nestabdyti[\s\S]*Šilumos ūkio įstatymo 14 straipsnio 1 dalis/);
    expect(plan('saskaita', { beda: 'vanduo', bustas_v: 'namas', ispejimo_data_v: DABAR }).santrauka).toContain('gali sustabdyti ir šildymą');
  });
});

describe('U30: vienintelis būstas', () => {
  const p = (dabar: string) => plan('antstolis', { kas: 'raginimas', rag_data: dabar, sutinki: 'taip' }, dabar);
  const eil = (x: Planas) => visi(x).find((v) => v.id === 'bustas')!;
  it('riba pagal metus, su išimtimis ir 36 mėnesiais', () => {
    expect(eil(p(DABAR)).tekstas.replace(/\u00a0/g, ' ')).toContain('11 530 eurų (2026 metų suma)');
    expect(eil(p('2027-01-04')).tekstas.replace(/\u00a0/g, ' ')).toContain('12 450 eurų (2027 metų suma)');
    expect(eil(p(DABAR)).kaip!.join(' ')).toMatch(/įkeistas[\s\S]*mažesnė už skolą[\s\S]*36 mėnesius/);
    for (const id of ['antstolis-bustas-riba', 'antstolis-bustas-isimtys', 'antstolis-bustas-36']) expect(duomenys.teiginiai[id]!.busena).toBe('is_istraukos');
  });
  it('raštas suskaičiuoja 36 mėnesių sumą', () => {
    expect(dok(p(DABAR), 'bustas', { iskaito: '250,50' }).tekstas.replace(/\u00a0/g, ' ')).toContain('Per 36 mėnesius tai sudaro 9 018,00 Eur.');
    expect(dok(p(DABAR), 'bustas').tekstas).toContain('tai sudaro ____________.');
  });
});

describe('U25: ar įstaiga dabar dirba', () => {
  const vdi = duomenys.institucijos.vdi!.darbo_laikas!, vvtat = duomenys.institucijos.vvtat!.darbo_laikas!;
  it.each([
    ['2026-12-28', '14:30', 'Dabar dirba iki 15.00.'],
    ['2026-12-28', '16:00', 'Dabar nedirba. Skambink rytoj nuo 9.00.'],
    ['2026-12-28', '12:30', 'Dabar pietūs. Skambink šiandien nuo 13.00.'],
    ['2026-12-28', '09:30', 'Dabar dirba iki 12.00, po pietų nuo 13.00 iki 15.00.'],
    ['2026-12-31', '13:30', 'Dabar dirba iki 14.00. Prieš šventę dirba trumpiau.'],
    ['2026-12-31', '14:30', 'Dabar nedirba. Skambink sausio 4 d. nuo 9.00.'],
    ['2027-01-01', '10:00', 'Dabar nedirba. Skambink sausio 4 d. nuo 9.00.'],
  ])('VDI %s %s', (data, val, tekstas) => {
    const [h, m] = val.split(':').map(Number) as [number, number];
    expect(arDirba(vdi, data, h * 60 + m).tekstas).toBe(tekstas);
  });
  it('kita įstaiga gruodžio 31 d. dar dirba', () => expect(arDirba(vvtat, '2026-12-31', 14 * 60 + 30)).toEqual({ dirba: true, tekstas: 'Dabar dirba iki 16.00. Prieš šventę dirba trumpiau.' }));
  it('laikas Vilniaus, ne įrenginio', () => expect(vilniausMinutes(new Date('2026-12-28T12:30:00Z'))).toBe(14 * 60 + 30));
});

describe('U27: metų sandūra', () => {
  const kaip = (p: Planas) => visi(p).flatMap((v) => v.kaip ?? []).join(' ');
  it('pašalpa pagal mirties metus, ne pagal šiandieną', () => {
    const p = (d: string, dabar: string) => kaip(plan('mirtis', { kada: 'anksciau', mirties_data: d, rupestis: 'laidotuves' }, dabar));
    expect(p('2026-12-30', '2027-01-05')).toMatch(/592 eurai/);
    expect(p('2026-12-30', '2027-01-05')).not.toContain('624');
    expect(p('2027-01-02', '2027-01-05')).toMatch(/624 eurai/);
    expect(p('nezinau', '2027-01-05')).toMatch(/592[\s\S]*624/);
  });
  it('vienkartinė pagal gimimo metus, mėnesinės pagal šiandieną', () => {
    const p = (d: string, dabar: string) => kaip(plan('gime', { ar_gime: 'taip', gimimo_data: d, uzregistruotas: 'ne', santuoka: 'taip', kas_tu: 'mama', darbas: 'ne' }, dabar));
    expect(p('2027-01-02', '2027-01-05')).toMatch(/1092 eurai, nes[\s\S]*136,50 euro per mėnesį\./);
    expect(p('2026-12-30', '2027-01-05')).toMatch(/1036 eurai, nes/);
    expect(p('2027-01-02', '2027-01-05')).toContain('Dabar tai 468 eurai');
    expect(p('2026-03-01', '2026-12-28')).toContain('sumos paklausk savivaldybės');
  });
  it('antstolio neliečiama suma nuo sausio 488', () => {
    const p = (dabar: string) => kaip(plan('antstolis', { kas: 'saskaita', ar_data: '2026-12-28' }, dabar));
    expect(p('2026-12-31')).toMatch(/bent 468[\s\S]*sausio bent 488/);
    expect(p('2027-01-02')).toContain('yra bent 488');
    expect(p('2027-01-02')).not.toContain('468');
  });
  it('gruodžio redakcija po Naujųjų virsta „pasitikrink“', () => {
    const t = duomenys.teiginiai['atleido-dgk-terminas-1m'] ?? Object.values(duomenys.teiginiai).find((x) => x.aktas === 'Darbo kodeksas' && x.busena === 'patikrinta')!;
    expect([busenaDabar(t, '2026-12-31'), busenaDabar(t, '2027-01-01')]).toEqual(['patikrinta', 'is_istraukos']);
  });
});

describe('U32: kur iš tikrųjų skaityta', () => {
  it('neoficialiai skaitytas teiginys turi svetainę, kitoks – ne', () => {
    expect(duomenys.teiginiai['kaimynas-bauda-pirma']!.skaityta).toBe('infolex.lt');
    expect(duomenys.teiginiai['atleido-dgk-rekvizitai']!.skaityta).toBe('temidy.lt');
    // Į neoficialią svetainę veda tik tos nuorodos, prie kurių tai parašyta.
    for (const t of Object.values(duomenys.teiginiai)) if (t.busena === 'patikrinta' && t.nuoroda?.includes('kodeksai.lt')) expect(t.skaityta, t.id).toBe('kodeksai.lt');
  });
});

describe('U40: naujų situacijų pataisos', () => {
  it('„Sodros“ išmoka: kiek priteista, bet ne daugiau kaip 185', () => {
    expect([[150], [300], [300, 200], [300, 50], [150, 150], [150, 200]].map(([p, m]) => sodrosIsmoka(p!, m))).toEqual([150, 185, 100, 185, 0, 0]);
    expect(['2026-12-31', '2027-01-01'].map((d) => sodrosIsmoka(300, 0, d))).toEqual([185, 195]);
    expect(duomenys.teiginiai['islaikymas-sodra-dydis']!.teiginys).toContain('185');
    expect(Object.values(duomenys.teiginiai).filter((t) => t.teiginys.includes('1,8 BSI')).map((t) => t.id)).toEqual([]);
  });
  it('„Sodros“ prašyti galima praėjus mėnesiui nuo antstolio', () => {
    const a = (d: string) => ({ kas: 'negaunu', priteista: 'taip', antstolis: 'taip', antstolio_data: d });
    expect(plan('islaikymas', a('2026-12-10')).antraste).toContain('nuo 2027 m. sausio 10 d.');
    expect(plan('islaikymas', a('2026-11-01')).antraste).toBe('Prašyk „Sodros“ išmokos vaikui');
  });
  it('bijančiam niekur nesiūlome tartis su kitu tėvu ar mama', () => {
    for (const x of visiKeliai(duomenys.situacijos.find((s) => s.id === 'islaikymas')!, DABAR).filter((k) => k.saugu === 'ne')) {
      const p = plan('islaikymas', x);
      expect(p.veiksmai.dabar[0]!.id).toBe('b-centras');
      expect(p.dokumentai.map((d) => d.id)).not.toContain('prasymas-moketi');
      expect(p.dokumentai.map((d) => d.id)).not.toContain('prasymas-tevystei');
      for (const v of visi(p)) { expect(v.kur, v.id).not.toBe('kitas-tevas'); expect(v.tekstas).not.toMatch(/geruoju|susitarsite|Raštu paprašyk/); }
      if (p.dokumentai.some((d) => d.id === 'ieskinys-islaikymui')) expect(dok(p, 'ieskinys-islaikymui').tekstas).toContain('nesitariau, nes bijau');
    }
  });
});
