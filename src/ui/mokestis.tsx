import { useState } from 'preact/hooks';
import { suma } from '../variklis/dokumentas.ts';
import { isakymoMokestis, MOKESCIO_RIBA } from '../variklis/mokestis.ts';
import { Saltiniai } from './bendra.tsx';

const skaicius = (x: string) => Number(x.replace(/[\s\u00a0€]/g, '').replace(',', '.'));

/** Kiek kainuoja teismo įsakymas. Suma lieka tik šiame lange. */
export function MokescioSkaiciuokle() {
  const [skola, setSkola] = useState('');
  const s = skaicius(skola);
  const klaida = skola.trim() && !(s > 0) ? 'Sumą rašyk skaičiais, pavyzdžiui, 800.' : s > MOKESCIO_RIBA ? 'Skaičiuojame skoloms iki 30 000 eurų. Dėl didesnės paklausk teismo raštinės.' : '';
  const r = !klaida && s > 0 ? isakymoMokestis(s) : undefined;
  return (
    <div class="skaiciuokle">
      <h3>Kiek kainuoja teismo įsakymas</h3>
      <div class="skaiciai">
        <div>
          <label for="mk-s">Kiek prašai iš viso</label>
          <input id="mk-s" inputMode="decimal" autocomplete="off" value={skola} placeholder="800" onInput={(e) => setSkola(e.currentTarget.value)} />
        </div>
        <div role="status">
          {klaida ? <p>{klaida}</p> : !r ? <p>Įrašyk sumą. Suskaičiuosime iškart.</p> : <>
            <p class="isvada">Apie {suma(String(r.internetu))} internetu</p>
            <p>Nunešus į teismą: apie {suma(String(r.popieriuje))}. Jei laimėsi, mokestį grąžins skolininkas.</p>
          </>}
        </div>
      </div>
      <p class="smulku">Mažiausios sumos kartais didinamos, todėl prieš mokėdamas ar mokėdama pasitikrink e.teismas.lt.</p>
      <Saltiniai ids={['depozitas-isakymas-kaina', 'depozitas-ieskinys-kaina', 'depozitas-ieskinys-elektroniniu-75']} />
    </div>
  );
}
