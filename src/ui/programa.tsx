import { useEffect, useState } from 'preact/hooks';
import { useBusena } from '../saugykla.ts';
import { Pradzia } from './pradzia.tsx';
import { Vedlys } from './vedlys.tsx';
import { PlanoEkranas } from './planas.tsx';
import { DokumentoEkranas } from './dokumentas.tsx';
import { Pagalba } from './pagalba.tsx';
import { Saltiniu } from './apie.tsx';
import { NustatymuEkranas } from './nustatymai.tsx';
import { Bylos } from './bylos.tsx';
import { Antraste } from './bendra.tsx';
import { Ikona } from './ikonos.tsx';

const kelias = () => decodeURI(location.hash.replace(/^#\/?/, '')).split('/').filter(Boolean);

function Ekranas({ k }: { k: string[] }) {
  const [a, b, c, d] = k;
  if (!a) return <Pradzia />;
  if (a === 's' && b) return <Vedlys key={b} id={b} zingsnis={c === undefined ? undefined : Number(c) || 0} />;
  if (a === 'byla' && b && c === 'dok' && d) return <DokumentoEkranas key={b + d} bylosId={b} dokId={d} />;
  if (a === 'byla' && b) return <PlanoEkranas key={b} bylosId={b} />;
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

export function Programa() {
  const [k, setK] = useState(kelias);
  const { nustatymai, bylos } = useBusena();
  useEffect(() => {
    const f = () => { document.body.dataset.narsyta = '1'; setK(kelias()); };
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
  useEffect(() => {
    document.documentElement.dataset.tekstas = nustatymai.tekstas;
    document.documentElement.dataset.tema = nustatymai.tema;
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
      <main id="turinys" tabIndex={-1}><Ekranas k={k} /></main>
      <footer class="apacia">
        <p>Tai pagalbininkas, o ne teisininkas. Prieš rimtą sprendimą pasitikrink šaltinį arba kreipkis dėl nemokamos teisinės pagalbos.</p>
        <p>Viskas, ką įrašai, lieka tik šiame įrenginyje. <a href="#/saltiniai">Šaltiniai ir kas patikrinta</a></p>
      </footer>
    </>
  );
}

