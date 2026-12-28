import { useMemo, useState } from 'preact/hooks';
import duomenys from 'virtual:duomenys';
import { arApieKita, arApieVaika, arDarbe, arSkubu, arVaikas, atpazinkKrize, krizesKalba } from '../variklis/krize.ts';
import { sukurkKalbuPaieska, sukurkPaieska } from '../variklis/paieska.ts';
import type { Kalba, Situacija } from '../variklis/tipai.ts';
import { useBusena } from '../saugykla.ts';
import { Antraste, InstitucijaKortele } from './bendra.tsx';
import { KrizesKortele } from './krize.tsx';
import { Ikona } from './ikonos.tsx';
import { artimiausi, TerminoEilute } from './bylos.tsx';
import { Testi } from './testi.tsx';

const ieskok = sukurkPaieska(duomenys.situacijos, duomenys.kitosTemos);
const ieskokKitaip = sukurkKalbuPaieska(duomenys.situacijos, duomenys.kalbos);

const SituacijosEilute = ({ s, kalba }: { s: Situacija; kalba?: Kalba | undefined }) => (
  <li>
    <a href={`#/s/${s.id}`}>
      <Ikona v={s.ikona} />
      <span><strong>{s.pavadinimas}</strong>{kalba ? <small lang={kalba.id}>{kalba.situacijos[s.id]![0]}</small> : <small>{s.trumpai}</small>}</span>
      <Ikona v="rodykle" />
    </a>
  </li>
);

export function Pradzia() {
  const [q, setQ] = useState('');
  const { bylos } = useBusena();
  const { rasta, kalba, kitaTema } = useMemo(() => {
    const { rasta: lt, kitaTema } = ieskok(q), kita = ieskokKitaip(q, lt);
    return { rasta: kita?.rasta ?? lt, kalba: kita?.kalba, kitaTema: kita ? undefined : kitaTema };
  }, [q]);
  const ieskoma = q.trim().length >= 2;
  // „Ieškau kitko“ galioja tik tai pačiai temai: parašius ką nors naujo vėl tikriname.
  const [atmesta, setAtmesta] = useState<string>();
  const rasta0 = useMemo(() => atpazinkKrize(q), [q]);
  const krize = rasta0 && rasta0 !== atmesta ? duomenys.krizes.find((k) => k.id === rasta0) : undefined;
  const darbe = krize?.id === 'smurtas' && arDarbe(q);
  const rodomos = krize && !krize.svelni ? duomenys.situacijos.filter((s) => s.id === (krize.situacija ?? (darbe ? 'atleido' : undefined))) : ieskoma ? rasta.map((r) => r.situacija) : [];
  const visos = !(krize && !krize.svelni) && !(ieskoma && rasta.length);
  const neturime = ieskoma && !krize && !rasta.length;
  const tevams = arApieVaika(q);
  const skubus = artimiausi(bylos).filter((t) => t.liko >= -7 && t.liko <= 14).slice(0, 3);
  return (
    <>
      <section class="ieskiklis" aria-labelledby="pradzia-h">
        <Antraste pavadinimas="Pradžia" klase="didele"><span id="pradzia-h">Ką daryti, kai...</span></Antraste>
        <form role="search" onSubmit={(e) => { e.preventDefault(); if (krize && !(krize.svelni && rasta.length)) document.getElementById('krize-h')?.scrollIntoView(); else if (ieskoma && rasta[0]) location.hash = `#/s/${rasta[0].situacija.id}`; }}>
          <label for="paieska">Kas nutiko? Rašyk savais žodžiais, gali be nosinių.</label>
          <div class="paieskos-laukas">
            <Ikona v="paieska" />
            <input id="paieska" type="search" autocomplete="off" enterkeyhint="go" placeholder="pvz., ismete is darbo" value={q} onInput={(e) => { setQ(e.currentTarget.value); if (!atpazinkKrize(e.currentTarget.value)) setAtmesta(undefined); }} />
          </div>
        </form>
        <p class="rezultatas" role="status">
          {!krize && kalba && ieskoma ? <span lang={kalba.id}>{kalba.rasta.replace('{n}', String(rasta.length))} {kalba.eilute}</span> : krize ? 'Žemiau yra numeriai, kuriais gali paskambinti.' : ieskoma && (rasta.length ? `Tinka: ${rasta.length}. Pasirink, kas arčiausiai.` : (kitaTema ? 'Tokios situacijos dar neturime. Žemiau parašyta, kur kreiptis.' : 'Neatpažinome. Pabandyk kitais žodžiais arba pasirink iš sąrašo žemiau.'))}
        </p>
        {!krize && ieskoma && !rasta.length && <p class="smulku">Jei tau sunku ar pavojinga: <a href="tel:116123"><strong>116 123</strong></a> arba <a href="tel:112"><strong>112</strong></a>.</p>}
      </section>
      {krize && <KrizesKortele k={krize} vaikas={arVaikas(q) && !tevams} tevams={tevams} artimam={arApieKita(q)} skubu={arSkubu(q)} kalba={duomenys.kalbos.find((x) => x.id === krizesKalba(q))} kitka={() => setAtmesta(krize.id)} />}
      {darbe && (
        <section class="neturime" aria-labelledby="darbe-h">
          <h2 id="darbe-h">Jei tai vyksta darbe</h2>
          <p>Užsirašyk, kada ir kas įvyko, kas matė. Išsaugok žinutes. Patarti gali darbo inspekcija.</p>
          <InstitucijaKortele i={duomenys.institucijos.vdi!} />
          <p>Jei dėl to verčia išeiti iš darbo ar atleido, atsidaryk šį planą:</p>
        </section>
      )}
      {neturime && (
        <section class="neturime" aria-labelledby="neturime-h">
          <h2 id="neturime-h">{kitaTema ? kitaTema.tema : 'Parašyk trumpiau, kas nutiko'}</h2>
          {kitaTema ? <><p>Plano šiai temai dar neturime. Arčiausiai yra ši įstaiga:</p><InstitucijaKortele i={duomenys.institucijos[kitaTema.institucija]!} /></>
            : <p>Užtenka dviejų ar trijų žodžių, pavyzdžiui, „sudaužė mašiną“. Jei tokio atvejo sąraše nėra, plano jam dar neturime.</p>}
          <p>Jei su kuo nors ginčijiesi, <a href="#/pagalba">nemokamai pasikonsultuok su teisininku</a>.</p>
        </section>
      )}
      {!ieskoma && !krize && <Testi />}
      {!ieskoma && skubus.length > 0 && (
        <section class="priminimai" aria-labelledby="art-h">
          <h2 id="art-h">Tavo artimiausi terminai</h2>
          <ul>{skubus.map((t) => <TerminoEilute key={t.raktas} t={t} />)}</ul>
        </section>
      )}
      {neturime && <h2 class="visos-h">Visos situacijos, kurioms turime planą</h2>}
      {visos ? (
        <nav class="lenta grupes" aria-label="Situacijos">
          {duomenys.grupes.map((g) => (
            <section key={g.id} aria-labelledby={`g-${g.id}`}>
              {neturime ? <h3 id={`g-${g.id}`}>{g.pavadinimas}</h3> : <h2 id={`g-${g.id}`}>{g.pavadinimas}</h2>}
              <ul>{g.situacijos.map((id) => <SituacijosEilute key={id} s={duomenys.situacijos.find((s) => s.id === id)!} />)}</ul>
            </section>
          ))}
        </nav>
      ) : rodomos.length > 0 && (
        <nav class="lenta" aria-label="Situacijos">
          <ul>{rodomos.map((s) => <SituacijosEilute key={s.id} s={s} kalba={kalba} />)}</ul>
        </nav>
      )}
    </>
  );
}
