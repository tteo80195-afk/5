import duomenys from 'virtual:duomenys';
import { ikelkDalis } from '../dalys.ts';
import { siandien } from '../variklis/datos.ts';
import { SIUNTEJAS } from '../variklis/dokumentas.ts';
import { atsakymaiZodziais, eik } from '../variklis/medis.ts';
import type { Planas } from '../variklis/planas.ts';
import { perkelk, susijusios } from '../variklis/susije.ts';
import type { Situacija, Susijusi } from '../variklis/tipai.ts';
import { gauk, keisk, type Byla, type Juodrastis } from '../saugykla.ts';
import { dataEkranui, situacija } from './bendra.tsx';
import { Ikona } from './ikonos.tsx';
import { naujasId } from './vedlys.tsx';

const kam = (b: { uz?: Record<string, string> | undefined }) => (b.uz ? b.uz.vardas?.trim() ?? '' : undefined);

/** Bėdos dažnai ateina po dvi. Paspaudus atsidaro kitos situacijos klausimai su jau žinomais atsakymais. */
export function ArNutikoIrTai({ b, p }: { b: Byla; p: Planas }) {
  const galimos = susijusios(p, duomenys.susije, duomenys.langelis);
  if (!galimos.length) return null;
  const pradek = async (x: Susijusi) => {
    try { await ikelkDalis([x.i]); } catch { location.hash = `#/s/${x.i}`; return; }
    const s = situacija(x.i)!, { atsakymai, perkelta } = perkelk(x, b, s, siandien());
    const { bylos, juodrasciai } = gauk(), senas = juodrasciai[x.i];
    // Pradėti to paties žmogaus atsakymai nedingsta: jie svarbesni už perkeltus.
    const tesiamas = senas && !bylos.some((y) => y.id === senas.byla) && kam(senas) === kam(b) ? senas : undefined;
    const byla = tesiamas?.byla ?? naujasId(), visi = { ...atsakymai, ...tesiamas?.atsakymai };
    keisk((y) => ({ juodrasciai: { ...y.juodrasciai, [x.i]: { atsakymai: visi, byla, uz: b.uz, perkelta: { ...perkelta, klausimai: perkelta.klausimai.filter((id) => visi[id] === atsakymai[id]) } } } }));
    location.hash = `#/s/${x.i}/${eik(s, visi).kelias.length}/${byla}`;
  };
  return (
    <section class="susije tik-ekranui" aria-labelledby="sus-h">
      <h2 id="sus-h">Gal nutiko ir tai?</h2>
      <ul>{galimos.map((x) => {
        const yra = gauk().bylos.find((y) => y.situacija === x.i && kam(y) === kam(b));
        return <li key={x.i}>{yra
          ? <a class="tekstinis" href={`#/byla/${yra.id}`}>Tavo kitas planas: {situacija(x.i)!.pavadinimas}<Ikona v="rodykle" /></a>
          : <button type="button" class="tekstinis" onClick={() => void pradek(x)}>{x.tekstas}<Ikona v="rodykle" /></button>}</li>;
      })}</ul>
    </section>
  );
}

/** Virš klausimo: kas atkeliavo iš kito plano. Kiekvieną atsakymą galima pakeisti. */
export function KasPerkelta({ s, j, atverta }: { s: Situacija; j: Juodrastis; atverta: boolean }) {
  const x = j.perkelta!, { kelias } = eik(s, j.atsakymai), zmogus: Record<string, string> = j.uz ?? gauk().siuntejas;
  const atsakymai = atsakymaiZodziais(s, j.atsakymai).flatMap(([k, a], n) => (x.klausimai.includes(kelias[n]!) ? [{ k, a, n }] : []));
  const laukai = Object.entries(x.laukai).flatMap(([id, v]) => { const l = s.dokumentai.flatMap((d) => d.laukai).find((l) => l.id === id); return l ? [[l.etikete, l.tipas === 'data' ? dataEkranui(v) : v]] : []; });
  const savi = SIUNTEJAS.filter((l) => zmogus[l.id]?.trim()).map((l) => [j.uz ? l.etikete.replace(/^Tavo (.)/, (_, r: string) => r.toUpperCase()) : l.etikete, zmogus[l.id]!]);
  if (!atsakymai.length && !laukai.length && !savi.length && !x.pastaba) return null;
  const rastams = [...savi, ...laukai];
  return (
    <details class="perkelta" open={atverta}>
      <summary>Perkėlėme iš plano „{situacija(x.is)?.pavadinimas}“</summary>
      {x.pastaba && <p><strong>{x.pastaba}</strong></p>}
      {atsakymai.length > 0 && <ul>{atsakymai.map(({ k, a, n }) => <li key={k}>{k} <strong>{a}</strong> <a href={`#/s/${s.id}/${n}/${j.byla}`}>Keisti<span class="sr"> atsakymą: {k}</span></a></li>)}</ul>}
      {rastams.length > 0 && <><p>Raštuose jau bus įrašyta, ten galėsi ir pakeisti:</p><ul>{rastams.map(([k, v]) => <li key={k}>{k}: <strong>{v}</strong></li>)}</ul></>}
    </details>
  );
}
