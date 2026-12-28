import { atleidimoDuomenys, skaiciuokAtleidima } from './atleidimas.ts';
import { arData, dataZodziais } from './datos.ts';
import { daugiskaita } from './terminai.ts';
import type { Atsakymai } from './tipai.ts';

/** Kilmininkas dokumento sakiniui „Man priklausė ... įspėjimas“. */
const LAIKAS: Record<string, string> = {
  'prieš 1 mėnesį': 'vieno mėnesio', 'prieš 2 mėnesius': 'dviejų mėnesių', 'prieš 3 mėnesius': 'trijų mėnesių',
  'prieš 2 savaites': 'dviejų savaičių', 'prieš 4 savaites': 'keturių savaičių', 'prieš 6 savaites': 'šešių savaičių', 'prieš 3 darbo dienas': 'trijų darbo dienų',
};

/**
 * Tai, ką galima suskaičiuoti iš atsakymų, kad planas ir dokumentai neklaustų to paties žmogaus:
 * `<datos klausimas>_jau` – ar ta diena jau praėjo; `ispejo` – ar apie atleidimą įspėjo laiku;
 * `f:*` – paruošti žodžiai dokumentams (`{{f:turejo}}`).
 */
export function faktai(a: Atsakymai, dabar: string): Atsakymai {
  const r: Atsakymai = {};
  for (const [id, v] of Object.entries(a)) if (arData(v)) r[`${id}_jau`] = v < dabar ? 'taip' : 'ne';
  if (a.atsakas_data && arData(a.atsakas_data)) r['f:kada_atsake'] = dataZodziais(a.atsakas_data);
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
