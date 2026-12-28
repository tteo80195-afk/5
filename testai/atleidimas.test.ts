import { describe, expect, it } from 'vitest';
import { atleidimoDuomenys, skaiciuokAtleidima, type Atleidimas } from '../src/variklis/atleidimas.ts';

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
