import { Component, type ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useState } from 'preact/hooks';
import { ikelkDalis, truksta, visosDalys } from '../dalys.ts';
import { arSaugo, useBusena, type Byla } from '../saugykla.ts';
import { Pradzia } from './pradzia.tsx';
import { Vedlys } from './vedlys.tsx';
import { PlanoEkranas } from './planas.tsx';
import { PlanoLapas } from './lapas.tsx';
import { DokumentoEkranas } from './dokumentas.tsx';
import { Pagalba } from './pagalba.tsx';
import { Saltiniu } from './apie.tsx';
import { NustatymuEkranas } from './nustatymai.tsx';
import { Bylos } from './bylos.tsx';
import { Antraste } from './bendra.tsx';
import { Ikona } from './ikonos.tsx';

const kelias = () => {
  const h = location.hash.replace(/^#\/?/, '');
  try { return decodeURI(h).split('/').filter(Boolean); } catch { return ['nera']; }
};

/** Netikėta klaida viename ekrane neturi palikti tuščio lango: 112 ir meniu lieka, žmogus gali eiti toliau. */
class Apsauga extends Component<{ children: ComponentChildren }, { klaida: boolean }> {
  override state = { klaida: false };
  override componentDidCatch() { this.setState({ klaida: true }); }
  override render() {
    if (!this.state.klaida) return this.props.children;
    return (
      <div class="siauras">
        <h1>Šio puslapio parodyti nepavyko</h1>
        <p>Tavo duomenys neištrinti. Grįžk į pradžią ir bandyk dar kartą.</p>
        <a class="mygtukas" href="#/">Grįžti į pradžią</a>
      </div>
    );
  }
}

/** Kurių situacijų aprašų reikia šiam ekranui. */
function reikia([a, b]: string[], bylos: Byla[]): string[] {
  if (a === 's' && b) return [b];
  if (a === 'byla') return bylos.filter((x) => x.id === b).map((x) => x.situacija);
  if (a === 'saltiniai') return visosDalys;
  return !a || a === 'bylos' ? bylos.map((x) => x.situacija) : [];
}

/** Palaukia, kol atkeliaus ekranui reikalingos dalys. Be ryšio pradžia vis tiek atsidaro: 112 ir pagalbos numeriai svarbiausi. */
function Laukia({ k }: { k: string[] }) {
  const { bylos } = useBusena();
  const ids = truksta(reikia(k, bylos)), raktas = ids.join();
  const [klaida, setKlaida] = useState(false);
  const [, perpiesk] = useState({});
  useEffect(() => {
    if (!raktas) return;
    let gyvas = true;
    ikelkDalis(raktas.split(',')).then(() => gyvas && perpiesk({}), () => gyvas && setKlaida(true));
    return () => { gyvas = false; };
  }, [raktas]);
  if (!raktas || (klaida && !k.length)) return <Ekranas k={k} />;
  if (klaida) return (
    <div class="siauras">
      <Antraste pavadinimas="Nepavyko įkelti">Šio plano įkelti nepavyko</Antraste>
      <p>Greičiausiai dingo internetas. Tavo duomenys neištrinti. Kai ryšys atsiras, bandyk dar kartą.</p>
      <button type="button" class="mygtukas" onClick={() => location.reload()}>Bandyti dar kartą</button>
    </div>
  );
  return <p class="kraunama" role="status">Kraunama...</p>;
}

function Ekranas({ k }: { k: string[] }) {
  const [a, b, c, d] = k;
  if (!a) return <Pradzia />;
  if (a === 's' && b) return <Vedlys key={b} id={b} zingsnis={c === undefined ? undefined : Number(c) || 0} />;
  if (a === 'byla' && b && c === 'dok' && d) return <DokumentoEkranas key={b + d} bylosId={b} dokId={d} />;
  if (a === 'byla' && b && c === 'lapas') return <PlanoLapas key={b} bylosId={b} />;
  if (a === 'byla' && b) return <PlanoEkranas key={b} bylosId={b} atsakas={c === 'atsakas'} />;
  if (a === 'bylos') return <Bylos />;
  if (a === 'pagalba') return <Pagalba />;
  if (a === 'saltiniai') return <Saltiniu />;
  if (a === 'nustatymai') return <NustatymuEkranas />;
  return <NeraEkrano />;
}

export const NeraEkrano = () => (
  <div class="siauras">
    <Antraste pavadinimas="Nerasta">Tokio puslapio nėra</Antraste>
    <p>Gal jį ištrynei arba nuoroda sena.</p>
    <a class="mygtukas" href="#/">Grįžti į pradžią</a>
  </div>
);

/** Kiek raidžių telpa eilutėje, priklauso ir nuo ekrano, ir nuo teksto dydžio, todėl `@media` čia neužtenka. */
function matuokPloti() {
  const e = document.documentElement, raidziu = e.clientWidth / parseFloat(getComputedStyle(e).fontSize);
  if (raidziu >= 17) delete e.dataset.plotis;
  else e.dataset.plotis = raidziu < 12.5 ? 'labai-siauras' : 'siauras';
}

export function Programa() {
  const [, perpiesk] = useState({});
  const { nustatymai, bylos } = useBusena();
  // Kelias skaitomas piešiant, o ne iš būsenos: kitaip atsakius ekranas būtų perpiešiamas dar kartą po `hashchange` ir greitai įrašyta data dingtų.
  const k = kelias();
  useEffect(() => {
    const f = () => { document.body.dataset.narsyta = '1'; perpiesk({}); };
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  useEffect(() => {
    // Spausdinant suskleistos plano dalys turi matytis, po to grįžta kaip buvo.
    let atverti: HTMLDetailsElement[] = [];
    const pries = () => { atverti = [...document.querySelectorAll<HTMLDetailsElement>('details[data-spaudai]:not([open])')]; atverti.forEach((d) => { d.open = true; }); };
    const po = () => { atverti.forEach((d) => { d.open = false; }); atverti = []; };
    addEventListener('beforeprint', pries);
    addEventListener('afterprint', po);
    return () => { removeEventListener('beforeprint', pries); removeEventListener('afterprint', po); };
  }, []);
  useLayoutEffect(() => {
    document.documentElement.dataset.tekstas = nustatymai.tekstas;
    document.documentElement.dataset.tema = nustatymai.tema;
    matuokPloti();
    addEventListener('resize', matuokPloti);
    return () => removeEventListener('resize', matuokPloti);
  }, [nustatymai]);
  const dabar = (x: string) => (k[0] === x ? 'page' as const : undefined);
  return (
    <>
      <a class="praleisti" href="#turinys" onClick={(e) => { e.preventDefault(); document.getElementById('turinys')?.focus(); }}>Pereiti prie turinio</a>
      <header class="virsus">
        <nav aria-label="Pagrindinis">
          <a class="namo" href="#/" aria-current={k.length ? undefined : 'page'} aria-label="Ką daryti, kai... Pradžia"><Ikona v="namas" /><span>Ką daryti, kai...</span></a>
          <a href="#/bylos" aria-current={dabar('bylos')}>Mano bylos{bylos.length ? ` (${bylos.length})` : ''}</a>
          <a href="#/pagalba" aria-current={dabar('pagalba')}>Teisininkas</a>
          <a href="#/nustatymai" aria-current={dabar('nustatymai')}>Nustatymai</a>
        </nav>
        <a class="sos" href="tel:112"><span>Gresia pavojus gyvybei?</span> <strong>Skambink 112</strong></a>
      </header>
      <main id="turinys" tabIndex={-1}>
        {!arSaugo && <p class="klaida" role="alert">Naršyklė neleidžia saugoti duomenų. Uždarius langą planai dings, todėl atsispausdink arba atsisiųsk, ko reikia.</p>}
        <Apsauga key={k.join('/')}><Laukia k={k} /></Apsauga>
      </main>
      <footer class="apacia">
        {/* Plane tą patį, tik su patikros data, pasako pats planas. */}
        {!(k[0] === 'byla' && k.length === 2) && <p>Tai pagalbininkas, o ne teisininkas. Prieš rimtą sprendimą pasitikrink šaltinį arba kreipkis dėl nemokamos teisinės pagalbos.</p>}
        <p>Viskas, ką įrašai, lieka tik šiame įrenginyje. <a href="#/saltiniai">Šaltiniai ir kas patikrinta</a></p>
      </footer>
    </>
  );
}

