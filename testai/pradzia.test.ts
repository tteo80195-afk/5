import { describe, expect, it } from 'vitest';
import { ikelkDuomenis, padalink } from '../irankiai/duomenys.ts';

const visi = ikelkDuomenis();
const { bendra, dalys } = padalink(visi);

describe('duomenų dalys pirmam ekranui', () => {
  it('niekas nepradingsta: visos dalys kartu yra visi duomenys', () => {
    expect(Object.keys(dalys).sort()).toEqual(visi.situacijos.map((s) => s.id).sort());
    for (const s of visi.situacijos) expect(dalys[s.id]!.situacija).toBe(s);
    const kartu = Object.assign({}, bendra.teiginiai, ...Object.values(dalys).map((d) => d.teiginiai));
    expect(Object.keys(kartu).sort()).toEqual(Object.keys(visi.teiginiai).sort());
  });
  it.each(visi.situacijos.map((s) => s.id))('%s: planui užtenka bendros ir savo dalies', (id) => {
    const turi = { ...bendra.teiginiai, ...dalys[id]!.teiginiai }, aprasas = JSON.stringify(dalys[id]!.situacija);
    const mini = Object.keys(visi.teiginiai).filter((t) => new RegExp(`(?<![a-z0-9_-])${t}(?![a-z0-9_-])`).test(aprasas));
    expect(mini.filter((t) => !turi[t])).toEqual([]);
  });
  it('bendroje dalyje planų nėra, o paieškos žodžiai yra', () => {
    for (const s of bendra.situacijos) {
      expect(Object.keys(s).sort()).toEqual(['id', 'ikona', 'paieska', 'pavadinimas', 'raktai', 'trumpai']);
      expect(s.paieska.length).toBeGreaterThan(7);
    }
  });
});
