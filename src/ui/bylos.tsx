import duomenys from 'virtual:duomenys';
import { siandien } from '../variklis/datos.ts';
import { sudarykPlana, type Planas } from '../variklis/planas.ts';
import { likoZodziais, terminoBukle, type TerminoBukle } from '../variklis/terminai.ts';
import { istrinkByla, useBusena, type Byla } from '../saugykla.ts';
import { Antraste, dataEkranui, fokusasAntrastei, situacija } from './bendra.tsx';
import { Ikona } from './ikonos.tsx';

/** Duomenims atsinaujinus senos bylos atsakymai gali nebetikti – tada plano nėra. */
export function bylosPlanas(b: Byla): Planas | undefined {
  const s = situacija(b.situacija);
  try { return s && sudarykPlana(s, b.atsakymai, duomenys, b.sukurta, siandien()); } catch { return undefined; }
}

export interface Artimas { raktas: string; byla: Byla; situacija: string; pavadinimas: string; data: string; liko: number; bukle: TerminoBukle }

/** Neatlikti visų bylų terminai ir savi priminimai, nuo artimiausio. */
export function artimiausi(bylos: Byla[]): Artimas[] {
  const dabar = siandien();
  return bylos.flatMap((byla) => {
    const p = bylosPlanas(byla), uz = byla.uz?.vardas?.trim();
    const vardas = situacija(byla.situacija)?.pavadinimas ?? 'Byla';
    const visi = [
      ...(p?.terminai ?? []).filter((t) => t.tipas === 'data' && !byla.atlikta.includes(`t:${t.aprasas.id}`)).map((t) => ({ raktas: byla.id + t.aprasas.id, pavadinimas: t.aprasas.pavadinimas, data: t.rezultatas!.data })),
      ...byla.priminimai.filter((x) => !byla.atlikta.includes(`p:${x.id}`)).map((x) => ({ raktas: byla.id + x.id, pavadinimas: x.tekstas, data: x.data })),
    ];
    return visi.map((x) => ({ ...x, byla, situacija: uz ? `${vardas}. Kam: ${uz}` : vardas, ...terminoBukle(x.data, dabar) }));
  }).sort((a, b) => a.data.localeCompare(b.data));
}

export const TerminoEilute = ({ t }: { t: Artimas }) => (
  <li class={`termino-eilute ${t.bukle}`}>
    <a href={`#/byla/${t.byla.id}`}>
      <strong>{likoZodziais(t.liko)}</strong>
      <span>{t.pavadinimas}, {dataEkranui(t.data)}</span>
      <small>{t.situacija}</small>
    </a>
  </li>
);

export function Bylos() {
  const { bylos } = useBusena();
  const terminai = artimiausi(bylos);
  return (
    <div class="siauras">
      <Antraste pavadinimas="Mano bylos">Mano bylos</Antraste>
      {!bylos.length && (
        <>
          <p>Čia atsiras planai, kuriuos susidarysi. Atsakyk į kelis klausimus ir planas išsisaugos pats.</p>
          <a class="mygtukas" href="#/">Pasirinkti, kas nutiko</a>
          <p>Planus jau turi kitame įrenginyje? <a href="#/nustatymai">Įkelk juos iš failo</a></p>
        </>
      )}
      {terminai.length > 0 && (
        <section class="priminimai" aria-labelledby="bt-h">
          <h2 id="bt-h">{new Set(terminai.map((t) => t.byla.id)).size > 1 ? 'Visų planų terminai pagal dieną' : 'Terminai'}</h2>
          <ul>{terminai.map((t) => <TerminoEilute key={t.raktas} t={t} />)}</ul>
          <p class="smulku">Kai programėlė uždaryta, ji priminti negali. Atsidaryk planą ir įsidėk terminus į telefono kalendorių, jis primins pats.</p>
        </section>
      )}
      {bylos.length > 0 && <h2>Planai</h2>}
      <ul class="bylu-sarasas">
        {bylos.map((b) => {
          const p = bylosPlanas(b);
          const s = situacija(b.situacija);
          const visi = p ? Object.values(p.veiksmai).flat() : [];
          const padaryta = visi.filter((v) => b.atlikta.includes(v.id)).length;
          return (
            <li key={b.id}>
              <a href={`#/byla/${b.id}`}>
                <Ikona v={s?.ikona ?? 'dokumentas'} />
                <span><strong>{s?.pavadinimas ?? 'Nežinoma situacija'}</strong>{b.uz?.vardas?.trim() && <small>Kam: {b.uz.vardas.trim()}</small>}
                  <small>{p?.antraste ?? 'Planą reikia sudaryti iš naujo'}</small>
                  <small>Sudaryta {dataEkranui(b.sukurta)} Atlikta {padaryta} iš {visi.length}.</small></span>
              </a>
              {p?.padetis.eiga && <a class="mygtukas antrinis" href={`#/byla/${b.id}/atsakas`}>{p.padetis.eiga.klausimas}</a>}
              <button type="button" class="mygtukas antrinis" aria-label={`Ištrinti planą „${s?.pavadinimas}“`}
                onClick={() => { if (confirm('Ištrinti šį planą ir jo dokumentų duomenis? Atkurti nebus galima.')) { istrinkByla(b.id); fokusasAntrastei(); } }}>
                <Ikona v="siuksles" />Ištrinti
              </button>
            </li>
          );
        })}
      </ul>
      {bylos.length > 0 && <p class="smulku">Planai yra tik šioje naršyklėje. Jei ilgai jos neatidarai arba išvalai jos duomenis, jie gali dingti. Svarbų planą atsispausdink arba <a href="#/nustatymai">išsaugok į failą</a>.</p>}
    </div>
  );
}
