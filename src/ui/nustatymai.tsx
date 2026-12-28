import { useRef, useState } from 'preact/hooks';
import { arSaugo, gauk, ikelkKopija, istrinkViska, keisk, useBusena, type Nustatymai } from '../saugykla.ts';
import { siandien } from '../variklis/datos.ts';
import { DIDZIAUSIA_KOPIJA, skaitykKopija, sudarykKopija } from '../variklis/kopija.ts';
import { daugiskaita } from '../variklis/terminai.ts';
import { Antraste, atsisiusk } from './bendra.tsx';
import { Ikona } from './ikonos.tsx';

const TEKSTAS: [Nustatymai['tekstas'], string][] = [['iprastas', 'Įprastas'], ['didelis', 'Didelis'], ['labai_didelis', 'Labai didelis']];
const TEMA: [Nustatymai['tema'], string][] = [['sistemos', 'Kaip telefone ar kompiuteryje'], ['sviesi', 'Šviesi'], ['tamsi', 'Tamsi']];

/** Planų perkėlimas į kitą įrenginį failu: niekur nesiunčiame, failą perkelia pats žmogus. */
function PlanuKopija() {
  const { bylos } = useBusena();
  const failas = useRef<HTMLInputElement>(null);
  const [zinia, setZinia] = useState<{ tekstas: string; klaida?: boolean }>();
  const planu = (n: number) => `${n} ${daugiskaita(n, ['planas', 'planai', 'planų'])}`;
  const ikelk = async (f: File | undefined) => {
    if (failas.current) failas.current.value = '';
    if (!f) return;
    const k = f.size <= DIDZIAUSIA_KOPIJA ? skaitykKopija(await f.text().catch(() => '')) : undefined;
    if (!k) { setZinia({ klaida: true, tekstas: 'Šis failas netinka. Reikia failo, kurį išsaugojo ši programa. Tavo planai nepakeisti.' }); return; }
    if (!k.bylos.length) { setZinia({ klaida: true, tekstas: 'Šiame faile planų nėra. Tavo planai nepakeisti.' }); return; }
    const { prideta, buvo } = ikelkKopija(k);
    setZinia({ tekstas: `${prideta ? `Įkelta: ${planu(prideta)}.` : 'Naujų planų faile nebuvo.'}${buvo ? ` Jau buvo: ${planu(buvo)}, jų nekeitėme.` : ''}` });
  };
  return (
    <section aria-labelledby="kopija-h">
      <h2 id="kopija-h">Perkelti planus į kitą įrenginį</h2>
      <p>Išsaugok planus į failą, persiųsk jį sau ir įkelk kitame telefone ar kompiuteryje.</p>
      <p><strong>Faile yra tavo vardas, adresas ir viskas, ką įrašei.</strong> Neduok jo kitiems, o perkėlus ištrink.</p>
      <div class="mygtukai">
        {bylos.length > 0 && <button type="button" class="mygtukas antrinis" onClick={() => {
          atsisiusk(new Blob([sudarykKopija(gauk(), siandien())], { type: 'application/json' }), `ka-daryti-kai-${siandien()}.json`);
          setZinia({ tekstas: `Faile ${planu(bylos.length)}. Rasi jį tarp atsisiųstų failų.` });
        }}>Išsaugoti į failą</button>}
        <button type="button" class="mygtukas antrinis" onClick={() => failas.current?.click()}>Įkelti iš failo</button>
      </div>
      <input ref={failas} type="file" accept=".json,application/json" hidden aria-label="Planų failas" onChange={(e) => void ikelk(e.currentTarget.files?.[0])} />
      <p role="status" class={zinia?.klaida ? 'klaida' : undefined}>{zinia?.tekstas}{zinia && !zinia.klaida && bylos.length > 0 && <> <a href="#/bylos">Mano bylos</a></>}</p>
    </section>
  );
}

export function NustatymuEkranas() {
  const { nustatymai } = useBusena();
  const [istrinta, setIstrinta] = useState(false);
  const Grupe = <R extends keyof Nustatymai>({ raktas, legenda, variantai }: { raktas: R; legenda: string; variantai: [Nustatymai[R], string][] }) => (
    <fieldset class="radijai"><legend>{legenda}</legend>
      {variantai.map(([v, t]) => (
        <label key={v}><input type="radio" name={raktas} checked={nustatymai[raktas] === v} onChange={() => keisk((b) => ({ nustatymai: { ...b.nustatymai, [raktas]: v } }))} /><span>{t}</span></label>
      ))}
    </fieldset>
  );
  return (
    <div class="siauras">
      <Antraste pavadinimas="Nustatymai">Nustatymai</Antraste>
      {Grupe({ raktas: 'tekstas', legenda: 'Teksto dydis', variantai: TEKSTAS })}
      {Grupe({ raktas: 'tema', legenda: 'Spalvos', variantai: TEMA })}
      <PlanuKopija />
      <h2>Ištrinti duomenis</h2>
      <p>Atsakymai, planai ir dokumentų duomenys saugomi tik šiame įrenginyje. Mes jų nematome. Jei įrenginiu naudojasi ir kiti, pabaigoje juos ištrink.</p>
      {!arSaugo && <p class="klaida">Naršyklė neleidžia saugoti duomenų. Uždarius langą planai dings.</p>}
      <button type="button" class="mygtukas pavojingas" onClick={() => {
        if (!confirm('Ištrinti visus planus, dokumentų duomenis ir tavo kontaktus? Atkurti nebus galima.')) return;
        istrinkViska(); setIstrinta(true);
      }}><Ikona v="siuksles" />Ištrinti visus mano duomenis</button>
      <p role="status">{istrinta && 'Viskas ištrinta.'}</p>
    </div>
  );
}
