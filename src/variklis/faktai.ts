import { atleidimoDuomenys, skaiciuokAtleidima } from './atleidimas.ts';
import { arData, dataZodziais, pridekMenesiu } from './datos.ts';
import { daugiskaita } from './terminai.ts';
import type { Atsakymai } from './tipai.ts';

/** Kilmininkas dokumento sakiniui „Man priklausė ... įspėjimas“. */
const LAIKAS: Record<string, string> = {
  'prieš 1 mėnesį': 'vieno mėnesio', 'prieš 2 mėnesius': 'dviejų mėnesių', 'prieš 3 mėnesius': 'trijų mėnesių',
  'prieš 2 savaites': 'dviejų savaičių', 'prieš 4 savaites': 'keturių savaičių', 'prieš 6 savaites': 'šešių savaičių', 'prieš 3 darbo dienas': 'trijų darbo dienų',
};

/** Minimali mėnesinė alga pagal metus (teiginys `nesumokejo-mma`). */
const MMA: Record<string, number> = { 2026: 1153, 2027: 1245 };

/** Pardavėjas atsako už gedimus, atsiradusius per 2 metus nuo gavimo; per pirmus metus įrodinėja jis. */
function garantija(gauta: string | undefined, pastebeta: string | undefined, dabar: string): string {
  if (!gauta || !arData(gauta)) return 'nezinoma';
  const zinoma = !!pastebeta && arData(pastebeta), diena = zinoma ? pastebeta : dabar;
  if (diena <= pridekMenesiu(gauta, 12)) return 'pirmi';
  if (diena <= pridekMenesiu(gauta, 24)) return 'antri';
  return zinoma ? 'baigesi' : 'nezinoma';
}

/**
 * Išmokų dydžiai. Vienkartinės priklauso nuo įvykio dienos, mėnesinės – nuo šiandienos,
 * todėl gruodį išsaugotas planas teisingas ir sausį. Nežinomų metų sumos nespėjame.
 */
function sumos(a: Atsakymai, dabar: string): Atsakymai {
  const metai = dabar.slice(0, 4);
  const diena = (x: string | undefined) => (x && arData(x) ? x : undefined);
  const mire = diena(a.mirties_data), gime = diena(a.gimimo_data);
  const pasalpa: Record<string, string> = { 2026: '592 eurai', 2027: '624 eurai' };
  return {
    'f:pasalpa': !mire ? 'Pašalpa yra 592 eurai, jei mirė 2026 metais, ir 624 eurai, jei 2027 metais.'
      : pasalpa[mire.slice(0, 4)] ? `Pašalpa yra ${pasalpa[mire.slice(0, 4)]}, nes mirtis įvyko ${mire.slice(0, 4)} metais.` : 'Pašalpos dydžio paklausk savivaldybės.',
    'f:vienkartine': !gime ? 'Vienkartinė išmoka: 1036 eurai, jei gimė 2026 metais nuo birželio, ir 1092 eurai, jei 2027 metais.'
      : gime.startsWith('2027') ? 'Vienkartinė išmoka: 1092 eurai, nes vaikas gimė 2027 metais.'
      : gime >= '2026-06-01' && gime < '2027' ? 'Vienkartinė išmoka: 1036 eurai, nes vaikas gimė 2026 metais.' : 'Vienkartinės išmokos sumos paklausk savivaldybės. Ji priklauso nuo gimimo dienos.',
    'f:vaiko_pinigai': metai === '2026' ? 'Vaiko pinigai: 129,50 euro per mėnesį, nuo 2027 metų sausio 136,50 euro.'
      : metai === '2027' ? 'Vaiko pinigai: 136,50 euro per mėnesį. Už 2026 metų mėnesius 129,50 euro.' : 'Vaiko pinigų dydžio paklausk savivaldybės.',
    'f:be_stazo': metai === '2026' ? 'Dabar tai 444 eurai per mėnesį. Nuo 2027 metų sausio 468 eurai, nuo liepos 546 eurai.'
      : dabar < '2027-07' ? 'Dabar tai 468 eurai per mėnesį, nuo liepos 546 eurai.' : metai === '2027' ? 'Dabar tai 546 eurai per mėnesį.' : 'Kiek moka dabar, paklausk savivaldybės.',
    'f:nelieciama': metai === '2026' ? 'Neliečiama suma dabar yra bent 468 eurai per mėnesį, o nuo 2027 metų sausio bent 488 eurai.'
      : metai === '2027' ? 'Neliečiama suma yra bent 488 eurai per mėnesį.' : 'Kokia neliečiama suma šiemet, paklausk antstolio.',
  };
}

/**
 * Tai, ką galima suskaičiuoti iš atsakymų, kad planas ir dokumentai neklaustų to paties žmogaus:
 * `<datos klausimas>_jau` – ar ta diena jau praėjo; `ispejo` – ar apie atleidimą įspėjo laiku;
 * `f:*` – paruošti žodžiai dokumentams (`{{f:turejo}}`).
 */
export function faktai(a: Atsakymai, dabar: string): Atsakymai {
  const r: Atsakymai = {};
  for (const [id, v] of Object.entries(a)) if (arData(v)) r[`${id}_jau`] = v < dabar ? 'taip' : 'ne';
  if (a.atsakas_data && arData(a.atsakas_data)) r['f:kada_atsake'] = dataZodziais(a.atsakas_data);
  if (a.preke_gauta) r.garantija = garantija(a.preke_gauta, a.pastebejo_data, a.rasymo_data && arData(a.rasymo_data) ? a.rasymo_data : dabar);
  Object.assign(r, sumos(a, dabar));
  const mma = MMA[dabar.slice(0, 4)];
  r['f:bustas_riba'] = mma ? `${(mma * 10).toLocaleString('lt-LT').replace(/\s/g, '\u00a0')} eurų (${dabar.slice(0, 4)} metų suma)` : '10 minimalių algų';
  const at = atleidimoDuomenys(a);
  // Be darbo pradžios nežinome, kuris įspėjimo laikas galioja, todėl dokumente to netvirtiname.
  if (at?.ispejo && (at.pradzia || at.pagrindas === 'valia')) {
    const s = skaiciuokAtleidima(at);
    r.ispejo = s.truko ? 'veluota' : 'laiku';
    r['f:laikas'] = LAIKAS[s.reikia] ?? s.reikia;
    r['f:turejo'] = dataZodziais(s.turejoIspeti);
    r['f:ispejo'] = dataZodziais(at.ispejo);
    const n = s.truko ?? 0;
    r['f:truko'] = at.pagrindas === 'valia' ? `${n} ${daugiskaita(n, ['darbo diena', 'darbo dienomis', 'darbo dienų'])}` : `${n} ${daugiskaita(n, ['diena', 'dienomis', 'dienų'])}`;
  }
  return r;
}
