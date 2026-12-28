import { useState } from 'preact/hooks';
import { siandien } from '../variklis/datos.ts';
import { suma } from '../variklis/dokumentas.ts';
import { ismokosRiba, sodrosIsmoka } from '../variklis/islaikymas.ts';
import { Saltiniai } from './bendra.tsx';

const skaicius = (x: string) => Number(x.replace(/[\s\u00a0€]/g, '').replace(',', '.'));

/** Kiek už vieną vaiką gali mokėti „Sodra“. Sumos lieka tik šiame lange. */
export function IslaikymoSkaiciuokle() {
  const [priteista, setPriteista] = useState('');
  const [moka, setMoka] = useState('');
  const [p, m] = [skaicius(priteista), moka.trim() ? skaicius(moka) : 0];
  const klaida = (priteista.trim() && !(p > 0)) || !(m >= 0) ? 'Sumą rašyk skaičiais, pavyzdžiui, 210.' : '';
  const r = !klaida && p > 0 ? sodrosIsmoka(p, m, siandien()) : undefined;
  return (
    <div class="skaiciuokle">
      <h3>Kiek vienam vaikui gali mokėti „Sodra“</h3>
      <div class="skaiciai">
        <div>
          <label for="isl-p">Kiek per mėnesį priteisė teismas</label>
          <input id="isl-p" inputMode="decimal" autocomplete="off" value={priteista} placeholder="210" onInput={(e) => setPriteista(e.currentTarget.value)} />
          <label for="isl-m">Kiek per mėnesį gauni iš skolininko</label>
          <input id="isl-m" inputMode="decimal" autocomplete="off" value={moka} placeholder="0" onInput={(e) => setMoka(e.currentTarget.value)} />
          <p class="smulku">Rašyk sumas vienam vaikui. Jų neišsaugome.</p>
        </div>
        <div>
          <h4>„Sodros“ išmoka per mėnesį</h4>
          <div role="status">
            {klaida ? <p>{klaida}</p> : r === undefined ? <p>Įrašyk priteistą sumą. Suskaičiuosime iškart.</p> : r === 0 ? <p>Gauni tiek, kiek priteista, todėl išmoka nepriklausytų.</p> : <>
              <p class="isvada">Apie {suma(String(r))}</p>
              <p>{r === ismokosRiba(siandien()) ? `Daugiau kaip ${ismokosRiba(siandien())} eurų per mėnesį „Sodra“ nemoka. Likusią dalį vis tiek išieško antstolis.` : m > 0 ? 'Tai skirtumas tarp priteistos sumos ir to, ką gauni.' : 'Tiek, kiek priteisė teismas.'}</p>
            </>}
          </div>
          {siandien() >= '2027' && <p><strong>Tai 2026 metų riba.</strong> Šiemet ji gali būti didesnė, todėl paklausk „Sodros“.</p>}
          <Saltiniai ids={['islaikymas-sodra-dydis']} />
        </div>
      </div>
    </div>
  );
}
