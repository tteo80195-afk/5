import { describe, expect, it } from 'vitest';
import { arDarboDiena, arData, dataZodziais, pridekDarboDienu, pridekMenesiu, siandien, sventes, velykos } from '../src/variklis/datos.ts';
import { likoZodziais, skaiciuokTermina, terminoBukle, trukmeZodziais } from '../src/variklis/terminai.ts';

describe('kalendorius', () => {
  it('Velykos sutampa su žinomomis datomis', () => {
    expect([2024, 2025, 2026, 2027, 2028, 2030, 2038].map(velykos)).toEqual(
      ['2024-03-31', '2025-04-20', '2026-04-05', '2027-03-28', '2028-04-16', '2030-04-21', '2038-04-25']);
  });
  it('kasmet 16 švenčių, tarp jų kilnojamos', () => {
    const s = sventes(2027);
    expect(s.size).toBe(16);
    expect(s.get('2027-05-02')).toBe('Motinos diena');
    expect(s.get('2027-06-06')).toBe('Tėvo diena');
    expect(s.get('2027-03-29')).toBe('Antroji Velykų diena');
    expect(sventes(2026).get('2026-05-03')).toBe('Motinos diena');
  });
  it('darbo dienos', () => {
    expect(arDarboDiena('2026-12-28')).toBe(true);
    expect(arDarboDiena('2026-12-24')).toBe(false);
    expect(arDarboDiena('2027-01-01')).toBe(false);
    expect(arDarboDiena('2027-01-02')).toBe(false);
    expect(arDarboDiena('2027-02-16')).toBe(false);
  });
  it('darbo dienos skaičiuojamos nuo kitos dienos ir peršoka šventes', () => {
    expect(pridekDarboDienu('2026-12-23', 1)).toBe('2026-12-28');
    expect(pridekDarboDienu('2026-12-28', 5)).toBe('2027-01-05');
    expect(pridekDarboDienu('2027-03-26', 1)).toBe('2027-03-30');
    expect(pridekDarboDienu('2026-12-25', 1)).toBe('2026-12-28');
  });
  it('mėnesiai: mėnesio galas ir keliamieji metai', () => {
    expect(pridekMenesiu('2026-01-31', 1)).toBe('2026-02-28');
    expect(pridekMenesiu('2028-01-31', 1)).toBe('2028-02-29');
    expect(pridekMenesiu('2028-02-29', 12)).toBe('2029-02-28');
    expect(pridekMenesiu('2026-11-30', 3)).toBe('2027-02-28');
    expect(pridekMenesiu('2026-12-15', 1)).toBe('2027-01-15');
  });
  it('datos tikrinamos griežtai', () => {
    expect(arData('2026-02-30')).toBe(false);
    expect(arData('2026-2-3')).toBe(false);
    expect(arData('2028-02-29')).toBe(true);
  });
  it('šiandiena – Vilniaus, ne įrenginio juostos', () => {
    expect(siandien(new Date('2026-12-28T22:30:00Z'))).toBe('2026-12-29');
    expect(siandien(new Date('2026-06-30T21:30:00Z'))).toBe('2026-07-01');
  });
  it('data žodžiais', () => expect(dataZodziais('2027-01-11')).toBe('2027 m. sausio 11 d.'));
});

describe('terminai', () => {
  it('paskutinė diena savaitgalį keliama į pirmadienį', () => {
    expect(skaiciuokTermina('2026-12-02', { kiek: 1, vienetas: 'menesiai' }))
      .toEqual({ data: '2027-01-04', pradine: '2027-01-02', perkelta: true, priezastis: 'savaitgalis' });
  });
  it('paskutinė diena per Kūčias keliama per visas Kalėdas ir savaitgalį', () => {
    expect(skaiciuokTermina('2026-11-24', { kiek: 1, vienetas: 'menesiai' }))
      .toEqual({ data: '2026-12-28', pradine: '2026-12-24', perkelta: true, priezastis: 'Kūčios' });
  });
  it('perkėlimas į kitus metus', () => {
    expect(skaiciuokTermina('2026-12-18', { kiek: 14, vienetas: 'dienos' }).data).toBe('2027-01-04');
  });
  it('neperkeliama, kai taisyklė to neleidžia', () => {
    expect(skaiciuokTermina('2026-12-02', { kiek: 1, vienetas: 'menesiai' }, false).data).toBe('2027-01-02');
  });
  it('metai ir valandos', () => {
    expect(skaiciuokTermina('2026-12-28', { kiek: 1, vienetas: 'metai' }).data).toBe('2027-12-28');
    expect(skaiciuokTermina('2026-12-28', { kiek: 48, vienetas: 'valandos' }).data).toBe('2026-12-30');
  });
  it('būklė ir „liko“ linksniuojama teisingai', () => {
    expect(terminoBukle('2026-12-27', '2026-12-28')).toEqual({ bukle: 'praejo', liko: -1 });
    expect(terminoBukle('2026-12-28', '2026-12-28').bukle).toBe('siandien');
    expect(terminoBukle('2027-01-04', '2026-12-28').bukle).toBe('skubu');
    expect(terminoBukle('2027-01-05', '2026-12-28').bukle).toBe('yra_laiko');
    expect([1, 2, 5, 11, 21, 22, 30].map(likoZodziais)).toEqual(['Liko 1 diena', 'Liko 2 dienos', 'Liko 5 dienos', 'Liko 11 dienų', 'Liko 21 diena', 'Liko 22 dienos', 'Liko 30 dienų']);
    expect(likoZodziais(-21)).toBe('Praėjo prieš 21 dieną');
  });
  it('trukmė žodžiais', () => {
    expect(trukmeZodziais({ kiek: 1, vienetas: 'menesiai' })).toBe('1 mėnesį');
    expect(trukmeZodziais({ kiek: 3, vienetas: 'menesiai' })).toBe('3 mėnesius');
    expect(trukmeZodziais({ kiek: 20, vienetas: 'dienos' })).toBe('20 dienų');
    expect(trukmeZodziais({ kiek: 14, vienetas: 'dienos' })).toBe('14 dienų');
    expect(trukmeZodziais({ kiek: 5, vienetas: 'darbo_dienos' })).toBe('5 darbo dienas');
  });
});
