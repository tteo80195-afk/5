import { useState } from 'preact/hooks';
import { atleidimoDuomenys, skaiciuokAtleidima } from '../variklis/atleidimas.ts';
import { suma } from '../variklis/dokumentas.ts';
import { daugiskaita } from '../variklis/terminai.ts';
import type { Atsakymai } from '../variklis/tipai.ts';
import { dataEkranui, Saltiniai } from './bendra.tsx';

/** Pagal jau atsakytas datas pats patikrina, ar įspėjo laiku ir kokia išeitinė priklauso. */
export function AtleidimoSkaiciuokle({ atsakymai }: { atsakymai: Atsakymai }) {
  // Atlyginimas lieka tik šiame lange: niekur nerašomas ir nesiunčiamas.
  const [alga, setAlga] = useState('');
  const a = atleidimoDuomenys(atsakymai);
  if (!a) return null;
  const r = skaiciuokAtleidima(a);
  const valia = a.pagrindas === 'valia';
  const n = Number(alga.replace(/[\s\u00a0€]/g, '').replace(',', '.'));
  const iseitine = alga.trim() && n > 0 ? suma(String(n * r.iseitineVdu)) : undefined;
  const vdu = r.iseitineVdu === 0.5 ? 'pusė vidutinio mėnesio atlyginimo' : r.iseitineVdu === 2 ? '2 vidutiniai mėnesio atlyginimai' : 'bent 6 vidutiniai mėnesio atlyginimai';
  const vnt = (k: number) => (valia ? `${k} ${daugiskaita(k, ['darbo diena', 'darbo dienomis', 'darbo dienų'])}` : `${k} ${daugiskaita(k, ['diena', 'dienomis', 'dienų'])}`);
  return (
    <section id="skaiciuokle" tabIndex={-1} class="skaiciuokle" aria-labelledby="sk-h">
      <h2 id="sk-h">Patikrinome tavo datas</h2>
      <div class="skaiciai">
        <div class={r.truko ? 'blogai' : undefined}>
          <h3>Ar įspėjo laiku</h3>
          <p>Turėjo įspėti {r.reikia}, vėliausiai <strong>{dataEkranui(r.turejoIspeti)}</strong></p>
          <p class="isvada">{r.truko === undefined ? 'Kada įspėjo, nenurodei. Palygink su šia data.' : r.truko ? `Įspėjo ${vnt(r.truko)} per vėlai` : 'Įspėjo laiku'}</p>
          {r.truko ? <p>Parašyk tai prašyme komisijai. Ką tai reiškia tavo atveju, sprendžia komisija.</p> : null}
          {r.ribinis && <p class="smulku">Metai darbe sueina kaip tik tarp įspėjimo ir paskutinės dienos. Paklausk darbo inspekcijos, ar tau nepriklauso ilgesnis įspėjimo laikas.</p>}
          {r.trumpiauNeiMetai === undefined && !valia && <p class="smulku">Kada pradėjai dirbti, nenurodei. Skaičiavome taip, lyg dirbtum bent metus.</p>}
          <Saltiniai ids={valia ? ['atleido-59-darbdavio-valia'] : ['atleido-57-ispejimas', ...(a.kartai === 3 ? ['atleido-57-ispejimas-trigubas', 'atleido-57-trigubas-placiau'] : a.kartai === 2 ? ['atleido-57-ispejimas-dvigubas'] : [])]} />
        </div>
        <div>
          <h3>Kokia išeitinė</h3>
          <p>Priklauso {vdu}.</p>
          <label for="sk-alga">Vidutinis mėnesio atlyginimas prieš mokesčius <small>(nebūtina)</small></label>
          <input id="sk-alga" inputMode="decimal" autocomplete="off" value={alga} placeholder="1500" onInput={(e) => setAlga(e.currentTarget.value)} />
          <p class="smulku">Sumos neišsaugome.</p>
          <p class="isvada" role="status">{iseitine && `Išeitinė ${valia ? 'bent' : 'apie'} ${iseitine} prieš mokesčius`}</p>
          <p class="smulku">Tikslų vidurkį skaičiuoja darbdavys pagal paskutinius mėnesius.</p>
          <Saltiniai ids={[valia ? 'atleido-59-iseitine' : 'atleido-57-iseitine']} />
        </div>
      </div>
    </section>
  );
}
