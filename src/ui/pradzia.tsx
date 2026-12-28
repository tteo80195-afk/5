import { useMemo, useState } from 'preact/hooks';
import duomenys from 'virtual:duomenys';
import { sukurkPaieska } from '../variklis/paieska.ts';
import { useBusena } from '../saugykla.ts';
import { Antraste } from './bendra.tsx';
import { Ikona } from './ikonos.tsx';
import { artimiausi, TerminoEilute } from './bylos.tsx';

const ieskok = sukurkPaieska(duomenys.situacijos);

export function Pradzia() {
  const [q, setQ] = useState('');
  const { bylos } = useBusena();
  const rasta = useMemo(() => ieskok(q), [q]);
  const ieskoma = q.trim().length >= 2;
  const rodomos = ieskoma && rasta.length ? rasta.map((r) => r.situacija) : duomenys.situacijos;
  const skubus = artimiausi(bylos).filter((t) => t.liko >= -7 && t.liko <= 14).slice(0, 3);
  return (
    <>
      <section class="ieskiklis" aria-labelledby="pradzia-h">
        <Antraste pavadinimas="Pradžia" klase="didele"><span id="pradzia-h">Ką daryti, kai...</span></Antraste>
        <form role="search" onSubmit={(e) => { e.preventDefault(); if (ieskoma && rasta[0]) location.hash = `#/s/${rasta[0].situacija.id}`; }}>
          <label for="paieska">Kas nutiko? Rašyk savais žodžiais, gali be nosinių.</label>
          <div class="paieskos-laukas">
            <Ikona v="paieska" />
            <input id="paieska" type="search" autocomplete="off" enterkeyhint="go" placeholder="pvz., ismete is darbo" value={q} onInput={(e) => setQ(e.currentTarget.value)} />
          </div>
        </form>
        <p class="rezultatas" role="status">
          {ieskoma && (rasta.length ? `Tinka: ${rasta.length}. Pasirink, kas arčiausiai.` : 'Tokios situacijos dar neturime. Žemiau yra visos, kurias turime. Dėl kitų klausimų padės nemokama teisinė pagalba (meniu „Teisininkas“).')}
        </p>
      </section>
      {!ieskoma && skubus.length > 0 && (
        <section class="priminimai" aria-labelledby="art-h">
          <h2 id="art-h">Tavo artimiausi terminai</h2>
          <ul>{skubus.map((t) => <TerminoEilute key={t.raktas} t={t} />)}</ul>
        </section>
      )}
      <nav class="lenta" aria-label="Situacijos">
        <ul>
          {rodomos.map((s) => (
            <li key={s.id}>
              <a href={`#/s/${s.id}`}>
                <Ikona v={s.ikona} />
                <span><strong>{s.pavadinimas}</strong><small>{s.trumpai}</small></span>
                <Ikona v="rodykle" />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
