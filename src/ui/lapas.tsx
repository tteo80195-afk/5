import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import duomenys from 'virtual:duomenys';
import { dataZodziais, dienosPavadinimas, siandien } from '../variklis/datos.ts';
import { terminoBukle } from '../variklis/terminai.ts';
import { useBusena } from '../saugykla.ts';
import { Antraste, artimiausiasTerminas } from './bendra.tsx';
import { bylosPlanas } from './bylos.tsx';
import { Ikona } from './ikonos.tsx';
import { NeraEkrano } from './programa.tsx';

/** Mažiau darbų, bet įskaitomai: iš tiek šrifto taškų senelis dar perskaito be akinių. */
const NORIMA = 20, MAZIAUSIA = 11, DIDZIAUSIA = 34;

/** Planas viename A4 lape didžiausiomis telpančiomis raidėmis. */
export function PlanoLapas({ bylosId }: { bylosId: string }) {
  const b = useBusena().bylos.find((x) => x.id === bylosId);
  const p = b && bylosPlanas(b);
  const lapas = useRef<HTMLDivElement>(null), remas = useRef<HTMLDivElement>(null);
  const [mastelis, setMastelis] = useState(1);
  // Prieš parodant: antraip tikro dydžio lapas akimirkai išstumtų turinį už siauro ekrano.
  useLayoutEffect(() => {
    const l = lapas.current, r = remas.current;
    if (!l || !r) return;
    const darbai = [...l.querySelectorAll<HTMLElement>('ol > li')], dar = l.querySelector<HTMLElement>('.dar')!;
    const telpa = (pt: number) => { l.style.fontSize = `${pt}pt`; return l.scrollHeight <= l.clientHeight && l.scrollWidth <= l.clientWidth; };
    const didziausia = () => { let pt = DIDZIAUSIA; while (pt > MAZIAUSIA && !telpa(pt)) pt -= .5; return pt; };
    const rodyk = (n: number) => {
      darbai.forEach((x, i) => { x.hidden = i >= n; });
      dar.textContent = n < darbai.length ? `Dar ${darbai.length - n} darbai yra plane telefone ar kompiuteryje.`.replace('Dar 1 darbai', 'Dar vienas darbas') : '';
      return didziausia();
    };
    const sutalpink = () => {
      const maziausiai = Math.min(3, darbai.length);
      let n = darbai.length;
      while (rodyk(n) < NORIMA && n > maziausiai) n--;
      setMastelis(Math.min(1, r.clientWidth / l.offsetWidth));
    };
    sutalpink();
    void document.fonts?.ready.then(sutalpink);
    addEventListener('resize', sutalpink);
    return () => removeEventListener('resize', sutalpink);
  }, [b]);
  if (!b || !p) return <NeraEkrano />;

  const t = artimiausiasTerminas(p, b);
  const darbai = [...p.veiksmai.dabar, ...p.veiksmai.siandien, ...p.veiksmai.savaite].filter((v) => !b.atlikta.includes(v.id)).sort((x, y) => Number(y.id === p.pirmas) - Number(x.id === p.pirmas));
  const numeriai = [...new Set([...p.telefonai.map((x) => x.kam), ...darbai.flatMap((v) => v.kur ?? [])])].map((id) => duomenys.institucijos[id]!).filter((i) => i.telefonas).slice(0, 3);
  const { vardas, padejejas, padejejo_tel: tel } = b.uz ?? {};
  return (
    <div class="lapo-ekranas">
      <p class="kelrodis"><a href={`#/byla/${b.id}`}><Ikona v="atgal" />Grįžti į planą</a></p>
      <Antraste pavadinimas="Planas viename lape">Planas viename lape</Antraste>
      <p>Raidės parenkamos kuo didesnės, kad viskas tilptų į vieną A4 lapą. Pakabink ant šaldytuvo ir žymėk, kas padaryta.</p>
      <button type="button" class="mygtukas" onClick={() => print()}><Ikona v="spausdinti" />Spausdinti lapą</button>
      <div ref={remas} class="lapo-remas" style={{ height: `calc(264mm * ${mastelis})` }}>
        <div ref={lapas} class="a4" style={{ transform: `scale(${mastelis})` }} role="region" aria-label="Lapo peržiūra">
          {vardas?.trim() && <p class="kam">{vardas.trim()}</p>}
          <h2>{p.antraste}</h2>
          {p.pavojus && <p class="langas"><strong>Gresia pavojus? Skambink 112.</strong></p>}
          {t && <p class="langas"><strong>{t.rezultatas!.data < siandien() ? 'Buvo iki' : 'Iki'} {dataZodziais(t.rezultatas!.data)}</strong> ({dienosPavadinimas(t.rezultatas!.data)}). {t.aprasas.pavadinimas}.{terminoBukle(t.rezultatas!.data, siandien()).liko === 0 && ' Tai šiandien!'}{t.teiginys.teisininkas_siandien && ' Pasitikslink su teisininku šiandien.'}</p>}
          <ol>{darbai.map((v) => <li key={v.id}><i aria-hidden="true" /><span>{v.tekstas}</span></li>)}</ol>
          <p class="dar" />
          {(numeriai.length > 0 || padejejas || tel) && (
            <div class="numeriai">
              {(padejejas?.trim() || tel?.trim()) && <p>Neaišku? Skambink: {padejejas} <strong>{tel}</strong></p>}
              {numeriai.map((i) => <p key={i.id}>{i.pavadinimas}: <strong>{i.telefonas}</strong></p>)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
