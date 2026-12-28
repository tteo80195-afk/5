import { useState } from 'preact/hooks';
import { arData, siandien } from '../variklis/datos.ts';
import { suma } from '../variklis/dokumentas.ts';
import { skaiciuokNetesybas } from '../variklis/netesybos.ts';
import { daugiskaita } from '../variklis/terminai.ts';
import { dataEkranui, Saltiniai } from './bendra.tsx';

const skaicius = (x: string) => Number(x.replace(/[\s\u00a0€]/g, '').replace(',', '.'));

/** Kiek darbdavys turi primokėti už tai, kad išėjus laiku neatsiskaitė. Sumos lieka tik šiame lange. */
export function NetesybuSkaiciuokle({ diena, irasyk, dokumentas }: { diena: string | undefined; irasyk?: (r: Record<string, string>) => void; dokumentas?: string }) {
  const [irasyta, setIrasyta] = useState('');
  const [turejo, setTurejo] = useState(diena && arData(diena) ? diena : '');
  const [vdu, setVdu] = useState('');
  const [skola, setSkola] = useState('');
  const [v, s, iki] = [skaicius(vdu), skaicius(skola), siandien()];
  const klaida = [vdu, skola].some((x) => x.trim() && !(skaicius(x) > 0)) ? 'Sumą rašyk skaičiais, pavyzdžiui, 1500.' : turejo > iki ? 'Ši diena dar neatėjo. Rašyk dieną, kurią jau turėjo sumokėti.' : '';
  const r = !klaida && v > 0 && s > 0 && arData(turejo) && turejo < iki ? skaiciuokNetesybas({ vdu: v, skola: s, turejo, iki }) : undefined;
  return (
    <section id="netesybos" tabIndex={-1} class="skaiciuokle" aria-labelledby="nt-h">
      <h2 id="nt-h">Kiek dar priklauso už vėlavimą</h2>
      <p>Jei darbas baigėsi, o su tavimi neatsiskaitė, be skolos priklauso ir netesybos. Tai papildomi pinigai už uždelstą laiką.</p>
      <div class="skaiciai">
        <div>
          <label for="nt-d">Kada turėjo sumokėti</label>
          <input id="nt-d" type="date" value={turejo} max={iki} onInput={(e) => setTurejo(e.currentTarget.value)} />
          <label for="nt-v">Vidutinis mėnesio atlyginimas prieš mokesčius</label>
          <input id="nt-v" inputMode="decimal" autocomplete="off" value={vdu} placeholder="1500" onInput={(e) => setVdu(e.currentTarget.value)} />
          <label for="nt-s">Kiek liko skolingi</label>
          <input id="nt-s" inputMode="decimal" autocomplete="off" value={skola} placeholder="800" onInput={(e) => setSkola(e.currentTarget.value)} />
          <p class="smulku">Sumų neišsaugome, kol nepaspaudi „Įrašyti į prašymą“.</p>
        </div>
        <div>
          <h3>Netesybos iki šiandien</h3>
          <div role="status">
            {klaida ? <p>{klaida}</p> : !r ? <p>Įrašyk dieną ir abi sumas. Suskaičiuosime iškart.</p> : <>
              <p class="isvada">Apie {suma(String(r.suma))}</p>
              <p>Vėluoja {r.menesiai} {daugiskaita(r.menesiai, ['mėnesį', 'mėnesius', 'mėnesių'])}{r.dienos ? ` ir ${r.dienos} ${daugiskaita(r.dienos, ['dieną', 'dienas', 'dienų'])}` : ''}. {r.pagrindas === 'skola' ? 'Skola mažesnė už mėnesio atlyginimą, todėl skaičiuojame nuo skolos.' : 'Skaičiuojame nuo mėnesio atlyginimo.'}</p>
              {r.riba && <p><strong>Suma skaičiuojama tik už 6 mėnesius:</strong> atsiskaityti turėjo {dataEkranui(turejo)}, kai dar galiojo ši riba.</p>}
              <p>Tai priedas prie skolos. {!r.riba && 'Kol nesumoka, suma auga.'}</p>
            </>}
          </div>
          {r && irasyk && (irasyta === String(r.suma)
            ? <p role="status"><strong>Įrašyta į prašymą.</strong> <a href={dokumentas}>Atidaryti prašymą</a></p>
            : <button type="button" class="mygtukas" onClick={() => { irasyk({ netesybos: String(r.suma), suma: String(s) }); setIrasyta(String(r.suma)); }}>Įrašyti į prašymą</button>)}
          <p class="smulku">Komisija ar teismas gali sumą sumažinti. Netesybų gali ir nebūti, jei pinigai vėluoja dėl tavo kaltės.</p>
          <Saltiniai ids={['nesumokejo-147-netesybos', 'nesumokejo-147-netesybos-maza-suma', ...(r?.riba ? ['nesumokejo-147-netesybos-riba'] : [])]} />
        </div>
      </div>
    </section>
  );
}
