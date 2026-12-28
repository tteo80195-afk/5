import { describe, expect, it } from 'vitest';
import { atleidimoDuomenys, skaiciuokAtleidima, type Atleidimas } from '../src/variklis/atleidimas.ts';
import { skaiciuokNetesybas } from '../src/variklis/netesybos.ts';

/** Atsakymai suskaičiuoti ranka pagal kalendorių. */
const b = (x: Partial<Atleidimas>) => {
  const r = skaiciuokAtleidima({ pagrindas: 'be_kaltes', paskutine: '2026-12-21', kartai: 1, ...x });
  return [r.turejoIspeti, r.truko, r.iseitineVdu];
};
describe('įspėjimo laikas ir išeitinė', () => {
  it('dirbo seniai, įspėjo laiku', () => expect(b({ pradzia: '2020-03-01', ispejo: '2026-11-20' })).toEqual(['2026-11-21', 0, 2]));
  it('dirbo seniai, įspėjo 10 dienų per vėlai', () => expect(b({ pradzia: '2020-03-01', ispejo: '2026-12-01' })).toEqual(['2026-11-21', 10, 2]));
  it('lygiai 1 metai: išeitinė pilna, o įspėjimo taisyklė ribinė', () => {
    const r = skaiciuokAtleidima({ pagrindas: 'be_kaltes', kartai: 1, pradzia: '2025-12-21', ispejo: '2026-12-06', paskutine: '2026-12-20' });
    expect(r).toMatchObject({ turejoIspeti: '2026-12-06', truko: 0, iseitineVdu: 2, ribinis: true });
  });
  it('iki metų trūksta vienos dienos', () => expect(b({ pradzia: '2025-12-22', paskutine: '2026-12-20', ispejo: '2026-12-06' })).toEqual(['2026-12-06', 0, 0.5]));
  it('darbdavio valia per Kalėdas: 24–27 dienos nesiskaičiuoja', () => expect(b({ pagrindas: 'valia', ispejo: '2026-12-23', paskutine: '2026-12-30' })).toEqual(['2026-12-27', 0, 6]));
  it('darbdavio valia: pritrūko vienos darbo dienos', () => expect(b({ pagrindas: 'valia', ispejo: '2026-12-28', paskutine: '2026-12-30' })).toEqual(['2026-12-27', 1, 6]));
  it('trigubas laikas dirbus trumpiau nei metus: 6 savaitės', () => expect(b({ pradzia: '2026-05-04', ispejo: '2026-11-16', kartai: 3 })).toEqual(['2026-11-09', 7, 0.5]));
  it('dvigubas laikas: 2 mėnesiai', () => expect(b({ pradzia: '2015-01-05', ispejo: '2026-10-31', paskutine: '2026-12-31', kartai: 2 })).toEqual(['2026-10-31', 0, 2]));
  it('trigubas laikas baigiasi trumpą vasarį', () => expect(b({ pradzia: '2015-01-05', ispejo: '2026-12-01', paskutine: '2027-02-28', kartai: 3 })).toEqual(['2026-11-30', 1, 2]));
  it('įspėjo žodžiu paskutinę dieną', () => expect(b({ pradzia: '2020-03-01', ispejo: '2026-12-21' })).toEqual(['2026-11-21', 30, 2]));
});

it('apsaugos iš atsakymų: kelios grupės, ilgiausia laimi', () => {
  const a = { kaip: 'nera_darbo', kada: '2026-12-01', paskutine: '2026-12-31', pradzia_darbo: 'nezinau' };
  expect(atleidimoDuomenys({ ...a, apsauga: 'sergu,pensija5' })?.kartai).toBe(2);
  expect(atleidimoDuomenys({ ...a, apsauga: 'nestumas,vaikas14,sergu' })?.kartai).toBe(3);
  expect(atleidimoDuomenys({ ...a, apsauga: 'ne' })).toMatchObject({ kartai: 1, pradzia: undefined });
  expect(atleidimoDuomenys({ ...a, apsauga: 'ne', kaip: 'kalte' })).toBeUndefined();
});

describe('netesybos (147 str. 2 d.)', () => {
  const n = (vdu: number, skola: number, turejo: string, iki: string) => { const r = skaiciuokNetesybas({ vdu, skola, turejo, iki }); return [r.suma, r.menesiai, r.dienos, r.riba]; };
  it('skola lygi atlyginimui, 7 mėnesiai', () => expect(n(2000, 2000, '2026-06-10', '2027-01-10')).toEqual([14000, 7, 0, false]));
  it('skola mažesnė už atlyginimą: skaičiuojama nuo skolos', () => expect(n(2000, 500, '2026-10-28', '2026-12-28')).toEqual([1000, 2, 0, false]));
  it('skola didesnė už atlyginimą: vis tiek nuo atlyginimo', () => expect(n(2000, 5000, '2026-10-28', '2026-12-28')[0]).toBe(4000));
  it('atsiskaityti turėjo gegužę: ne daugiau kaip 6 mėnesiai', () => expect(n(2000, 2000, '2026-05-31', '2027-01-31')).toEqual([12000, 8, 0, true]));
  it('ribos kraštas: birželio 6 d. riba yra, 7 d. nebėra', () => {
    expect(n(1000, 1000, '2026-06-06', '2027-01-06').slice(0, 1)).toEqual([6000]);
    expect(n(1000, 1000, '2026-06-07', '2027-01-07').slice(0, 1)).toEqual([7000]);
  });
  it('nepilnas mėnuo proporcingai: 14 iš 28 vasario dienų', () => expect(n(1000, 1000, '2027-02-01', '2027-02-15')).toEqual([500, 0, 14, false]));
});
