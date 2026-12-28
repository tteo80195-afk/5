import { useMemo, useState } from 'preact/hooks';
import duomenys from 'virtual:duomenys';
import { atpazinkKrize, krizesKalba } from '../variklis/krize.ts';
import { sukurkKalbuPaieska, sukurkPaieska } from '../variklis/paieska.ts';
import { useBusena } from '../saugykla.ts';
import { Antraste } from './bendra.tsx';
import { KrizesKortele } from './krize.tsx';
import { Ikona } from './ikonos.tsx';
import { artimiausi, TerminoEilute } from './bylos.tsx';

const ieskok = sukurkPaieska(duomenys.situacijos);
const ieskokKitaip = sukurkKalbuPaieska(duomenys.situacijos, duomenys.kalbos);

export function Pradzia() {
  const [q, setQ] = useState('');
  const { bylos } = useBusena();
  const { rasta, kalba } = useMemo(() => {
    const lt = ieskok(q), kita = ieskokKitaip(q, lt);
    return { rasta: kita?.rasta ?? lt, kalba: kita?.kalba };
  }, [q]);
  const ieskoma = q.trim().length >= 2;
  // „Ieškau kitko“ galioja tik tai pačiai temai: parašius ką nors naujo vėl tikriname.
  const [atmesta, setAtmesta] = useState<string>();
  const rasta0 = useMemo(() => atpazinkKrize(q), [q]);
  const krize = rasta0 && rasta0 !== atmesta ? duomenys.krizes.find((k) => k.id === rasta0) : undefined;
  const rodomos = krize ? duomenys.situacijos.filter((s) => s.id === krize.situacija) : ieskoma && rasta.length ? rasta.map((r) => r.situacija) : duomenys.situacijos;
  const skubus = artimiausi(bylos).filter((t) => t.liko >= -7 && t.liko <= 14).slice(0, 3);
  return (
    <>
      <section class="ieskiklis" aria-labelledby="pradzia-h">
        <Antraste pavadinimas="Pradžia" klase="didele"><span id="pradzia-h">Ką daryti, kai...</span></Antraste>
        <form role="search" onSubmit={(e) => { e.preventDefault(); if (krize) document.getElementById('krize-h')?.scrollIntoView(); else if (ieskoma && rasta[0]) location.hash = `#/s/${rasta[0].situacija.id}`; }}>
          <label for="paieska">Kas nutiko? Rašyk savais žodžiais, gali be nosinių.</label>
          <div class="paieskos-laukas">
            <Ikona v="paieska" />
            <input id="paieska" type="search" autocomplete="off" enterkeyhint="go" placeholder="pvz., ismete is darbo" value={q} onInput={(e) => { setQ(e.currentTarget.value); if (!atpazinkKrize(e.currentTarget.value)) setAtmesta(undefined); }} />
          </div>
        </form>
        <p class="rezultatas" role="status">
          {!krize && kalba && ieskoma ? <span lang={kalba.id}>{kalba.rasta.replace('{n}', String(rasta.length))} {kalba.eilute}</span> : krize ? 'Žemiau yra numeriai, kuriais gali paskambinti.' : ieskoma && (rasta.length ? `Tinka: ${rasta.length}. Pasirink, kas arčiausiai.` : 'Tokios situacijos dar neturime. Žemiau yra visos, kurias turime. Dėl kitų klausimų padės nemokama teisinė pagalba (meniu „Teisininkas“).')}
        </p>
      </section>
      {krize && <KrizesKortele k={krize} kalba={duomenys.kalbos.find((x) => x.id === krizesKalba(q))} kitka={() => setAtmesta(krize.id)} />}
      {!ieskoma && skubus.length > 0 && (
        <section class="priminimai" aria-labelledby="art-h">
          <h2 id="art-h">Tavo artimiausi terminai</h2>
          <ul>{skubus.map((t) => <TerminoEilute key={t.raktas} t={t} />)}</ul>
        </section>
      )}
      {rodomos.length > 0 && <nav class="lenta" aria-label="Situacijos">
        <ul>
          {rodomos.map((s) => (
            <li key={s.id}>
              <a href={`#/s/${s.id}`}>
                <Ikona v={s.ikona} />
                <span><strong>{s.pavadinimas}</strong>{kalba && ieskoma ? <small lang={kalba.id}>{kalba.situacijos[s.id]![0]}</small> : <small>{s.trumpai}</small>}</span>
                <Ikona v="rodykle" />
              </a>
            </li>
          ))}
        </ul>
      </nav>}
    </>
  );
}
