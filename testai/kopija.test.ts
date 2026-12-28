import { describe, expect, it } from 'vitest';
import { skaitykKopija, sudarykKopija, sujunk, type Byla } from '../src/variklis/kopija.ts';

const byla = (id: string, sukurta = '2026-12-28'): Byla => ({ id, situacija: 'skola', atsakymai: { rasei: 'ne' }, sukurta, atlikta: ['a'], dokumentai: { x: { suma: '500' } }, priminimai: [{ id: 'p', data: '2027-01-05', tekstas: 'Paskambinti' }], uz: { vardas: 'Vardenė' } });

describe('planų kopija', () => {
  it('grįžta tokia pati', () => {
    const k = { bylos: [byla('a'), byla('b')], siuntejas: { vardas: 'Ąžuolas Žėkas' } };
    expect(skaitykKopija(`\uFEFF${sudarykKopija(k, '2026-12-28')}`)).toEqual(k);
  });
  it('svetimas ar sugadintas failas atmetamas, bloga dalis praleidžiama', () => {
    for (const x of ['', 'x', '{}', '[]', 'null', '{"programa":"kita","bylos":[]}', '{"programa":"ka-daryti-kai","bylos":5}']) expect(skaitykKopija(x), x).toBeUndefined();
    const k = skaitykKopija(JSON.stringify({ programa: 'ka-daryti-kai', bylos: [byla('a'), { id: 'b' }, 7, { ...byla('c'), atsakymai: { rasei: { x: 1 } }, atlikta: [1, 'z'] }], siuntejas: { vardas: 5 } }))!;
    expect(k.bylos.map((b) => b.id)).toEqual(['a', 'c']);
    expect([k.bylos[1]!.atsakymai, k.bylos[1]!.atlikta, k.siuntejas]).toEqual([{}, ['z'], {}]);
  });
  it('įkeliant nieko neperrašome', () => {
    const r = sujunk({ bylos: [byla('a')], siuntejas: { vardas: 'Mano', adresas: '' } }, { bylos: [{ ...byla('a'), atlikta: [] }, byla('b', '2026-12-01'), byla('b')], siuntejas: { vardas: 'Kito', adresas: 'G. 1' } });
    expect([r.prideta, r.buvo, r.bylos.map((b) => b.id), r.bylos[0]!.atlikta]).toEqual([1, 2, ['a', 'b'], ['a']]);
    expect(r.siuntejas).toEqual({ vardas: 'Mano', adresas: 'G. 1' });
  });
});
