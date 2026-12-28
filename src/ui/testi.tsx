import { useEffect, useState } from 'preact/hooks';
import { ikelkDalis, truksta } from '../dalys.ts';
import { eik, likoDaugiausia } from '../variklis/medis.ts';
import { keisk, useBusena } from '../saugykla.ts';
import { situacija } from './bendra.tsx';
import { Ikona } from './ikonos.tsx';

/** Pradžioje: pradėti, bet nebaigti klausimai. Išsigandusį žmogų dažnai pertraukia skambutis. */
export function Testi() {
  const { bylos, juodrasciai } = useBusena();
  const [, perpiesk] = useState({});
  const laukiama = truksta(Object.keys(juodrasciai)).join();
  useEffect(() => {
    let gyvas = true;
    if (laukiama) ikelkDalis(laukiama.split(',')).then(() => gyvas && perpiesk({}), () => { /* be ryšio lieka mygtukas be skaičiaus */ });
    return () => { gyvas = false; };
  }, [laukiama]);
  const nebaigti = Object.entries(juodrasciai).flatMap(([id, j]) => {
    const s = situacija(id);
    // Baigtas planas yra „Mano bylose“, net jei jo atsakymai pradėti keisti.
    if (!s || !j?.atsakymai || bylos.some((b) => b.id === j.byla)) return [];
    const vardas = j.uz?.vardas?.trim(), kur = (n: number) => `#/s/${id}/${n}${j.byla ? `/${j.byla}` : ''}`;
    // Klausimai dar neatkeliavo: mygtukas jau yra, kad vėliau nešokinėtų sąrašas. Per didelį numerį vedlys sumažina pats.
    const n = Object.keys(j.atsakymai).length;
    if (truksta([id]).length) return n ? [{ s, vardas, kiek: '', kur: kur(n) }] : [];
    const { kelias, dabar } = eik(s, j.atsakymai);
    if (!kelias.length || dabar.tipas !== 'klausimas') return [];
    return [{ s, vardas, kiek: ` (${kelias.length}\u00a0iš\u00a0${kelias.length + likoDaugiausia(s, dabar.id)})`, kur: kur(kelias.length) }];
  });
  if (!nebaigti.length) return null;
  const isNaujo = (id: string) => {
    keisk((b) => ({ juodrasciai: Object.fromEntries(Object.entries(b.juodrasciai).filter(([x]) => x !== id)) }));
    location.hash = `#/s/${id}`;
  };
  return (
    <section class="testi" aria-label="Nebaigti klausimai">
      <ul>{nebaigti.map(({ s, vardas, kiek, kur }) => (
        <li key={s.id}>
          <a class="mygtukas" href={kur}><Ikona v={s.ikona} /><span>Tęsti: {s.pavadinimas}{kiek}{vardas && <small>Kam: {vardas}</small>}</span></a>
          <button type="button" class="tekstinis" onClick={() => isNaujo(s.id)}>Pradėti iš naujo<span class="sr">: {s.pavadinimas}</span></button>
        </li>
      ))}</ul>
    </section>
  );
}
