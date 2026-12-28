import { useEffect, useState } from 'preact/hooks';
import duomenys from 'virtual:duomenys';
import { siandien } from '../variklis/datos.ts';
import { rastoReiksmes, uzpildyk } from '../variklis/dokumentas.ts';
import { LANGELIO_LAUKAI, pirmasSakinys, type Vizitas } from '../variklis/langelis.ts';
import { dokumentoPlanas, type Planas } from '../variklis/planas.ts';
import { gauk, keiskByla, type Byla } from '../saugykla.ts';
import { InstitucijaKortele } from './bendra.tsx';
import { Ikona } from './ikonos.tsx';

/** Rašto priedai tokie, kokie išeina užpildžius jį šios bylos duomenimis. */
function priedai(b: Byla, planas: Planas, id: string): string[] {
  const p = dokumentoPlanas(planas, id), d = p?.dokumentai.find((x) => x.id === id);
  if (!p || !d) return [];
  const r = rastoReiksmes(d, [...planas.dokumentai, ...planas.ankstesni], b, p.padetis, b.uz ?? gauk().siuntejas);
  return uzpildyk(d, r, p.atsakymai, p.pabaigosId, duomenys.teiginiai, siandien()).priedai.map((x) => x.replace(/_{3,}/g, '...'));
}

/** Viskas, ko reikia prie langelio, viename lape: ką pasiimti, ką pasakyti, ko prašyti ir ką užsirašyti. */
export function LangelioKortele({ b, p, vizitai }: { b: Byla; p: Planas; vizitai: Vizitas[] }) {
  const [kur, setKur] = useState(vizitai[0]!.id);
  const v = vizitai.find((x) => x.id === kur) ?? vizitai[0]!;
  const l = duomenys.langelis, uzrasai = b.langelis?.[v.id] ?? {};
  const dingo = b.situacija === 'dokumentai' && b.atsakymai.ka !== 'teises';
  useEffect(() => {
    const po = () => { delete document.documentElement.dataset.spausdinti; };
    addEventListener('afterprint', po);
    return () => { removeEventListener('afterprint', po); po(); };
  }, []);
  const rasyk = (id: string, r: string) => keiskByla(b.id, (x) => ({ langelis: { ...x.langelis, [v.id]: { ...x.langelis?.[v.id], [id]: r } } }));
  return (
    <div class="langelis">
      {vizitai.length > 1 && (
        <fieldset class="radijai tik-ekranui"><legend>Kur eini?</legend>
          {vizitai.map((x) => <label key={x.id}><input type="radio" name="langelis-kur" checked={x.id === v.id} onChange={() => setKur(x.id)} /><span>{x.einu}</span></label>)}
        </fieldset>
      )}
      <h3>{v.einu}</h3>
      <InstitucijaKortele i={v.istaiga} />
      <p class="smulku">Dar namie pasitikrink, ar šiandien dirba ir ar reikia užsirašyti iš anksto.</p>
      {!v.dokumentai.length && <><h4>Ko eini</h4><ul>{v.reikalai.map((x) => <li key={x}>{x}</li>)}</ul></>}
      <h4>Pasiimk</h4>
      <ul class="pasiimk">
        {v.dokumentai.map((d) => {
          const kartu = priedai(b, p, d.id);
          return (
            <li key={d.id}><a href={`#/byla/${b.id}/dok/${d.id}`}>{d.pavadinimas}</a>{!b.dokumentai[d.id] && <span class="tik-ekranui"> (dar nepildytas)</span>}
              {kartu.length > 0 && <>. Kartu pridėk:<ul>{kartu.map((x) => <li key={x}>{x}</li>)}</ul></>}
            </li>
          );
        })}
        {v.dokumentai.length ? <li>{l.pasiimk.egzemplioriai}</li> : <li>{l.pasiimk.be_rasto}</li>}
        <li>{dingo ? l.pasiimk.dingo : l.pasiimk.dokumentas}</li>
        {b.uz && <li>{l.pasiimk.uz_kita}</li>}
      </ul>
      {b.uz && <p>{l.uz_kita}</p>}
      <h4>Pirmas sakinys</h4>
      <blockquote>{pirmasSakinys(v, b.uz && (b.uz.vardas ?? ''))}</blockquote>
      {v.pasakyk.length > 0 && (b.uz || v.dokumentai.length > 0) && <><p>{b.uz ? 'Jei tas žmogus eina kartu, gali pasakyti taip:' : 'Jei paklaus, kas nutiko:'}</p><blockquote>{v.pasakyk.join(' ')}</blockquote></>}
      {v.klausk.length > 0 && <><h4>Paklausk</h4><ul>{v.klausk.map((x) => <li key={x}>{x}</li>)}</ul></>}
      <h4>Ko prašyti</h4>
      <ul>{v.prasyk.map((x) => <li key={x}>{x}</li>)}</ul>
      <h4>Užsirašyk prie langelio</h4>
      {LANGELIO_LAUKAI.map((x) => {
        const id = `lg-${v.id}-${x.id}`, bendri = { id, value: uzrasai[x.id] ?? '', autocomplete: 'off' as const, onInput: (e: { currentTarget: HTMLInputElement | HTMLTextAreaElement }) => rasyk(x.id, e.currentTarget.value) };
        return <div class="laukas" key={id}><label for={id}>{x.etikete}</label>{x.tipas === 'ilgas' ? <textarea rows={2} {...bendri} /> : x.tipas === 'data' ? <input type="date" {...bendri} /> : <input type="text" {...bendri} />}</div>;
      })}
      <p class="smulku tik-ekranui">Užrašai išsaugomi iškart ir lieka šiame plane. Jų prireiks, jei įstaiga sakys, kad nieko negavo.</p>
      <button type="button" class="mygtukas antrinis" onClick={() => { document.documentElement.dataset.spausdinti = 'langelis'; print(); }}><Ikona v="spausdinti" />Spausdinti šį lapą</button>
    </div>
  );
}
