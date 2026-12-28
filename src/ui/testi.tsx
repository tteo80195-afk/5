import { eik, likoDaugiausia } from '../variklis/medis.ts';
import { keisk, useBusena } from '../saugykla.ts';
import { situacija } from './bendra.tsx';
import { Ikona } from './ikonos.tsx';

/** Pradžioje: pradėti, bet nebaigti klausimai. Išsigandusį žmogų dažnai pertraukia skambutis. */
export function Testi() {
  const { bylos, juodrasciai } = useBusena();
  const nebaigti = Object.entries(juodrasciai).flatMap(([id, j]) => {
    const s = situacija(id);
    // Baigtas planas yra „Mano bylose“, net jei jo atsakymai pradėti keisti.
    if (!s || !j?.atsakymai || bylos.some((b) => b.id === j.byla)) return [];
    const { kelias, dabar } = eik(s, j.atsakymai);
    if (!kelias.length || dabar.tipas !== 'klausimas') return [];
    return [{ s, vardas: j.uz?.vardas?.trim(), atsakyta: kelias.length, viso: kelias.length + likoDaugiausia(s, dabar.id), kur: `#/s/${id}/${kelias.length}${j.byla ? `/${j.byla}` : ''}` }];
  });
  if (!nebaigti.length) return null;
  const isNaujo = (id: string) => {
    keisk((b) => ({ juodrasciai: Object.fromEntries(Object.entries(b.juodrasciai).filter(([x]) => x !== id)) }));
    location.hash = `#/s/${id}`;
  };
  return (
    <section class="testi" aria-label="Nebaigti klausimai">
      <ul>{nebaigti.map(({ s, vardas, atsakyta, viso, kur }) => (
        <li key={s.id}>
          <a class="mygtukas" href={kur}><Ikona v={s.ikona} /><span>Tęsti: {s.pavadinimas} ({atsakyta}{'\u00a0'}iš{'\u00a0'}{viso}){vardas && <small>Kam: {vardas}</small>}</span></a>
          <button type="button" class="tekstinis" onClick={() => isNaujo(s.id)}>Pradėti iš naujo<span class="sr">: {s.pavadinimas}</span></button>
        </li>
      ))}</ul>
    </section>
  );
}
