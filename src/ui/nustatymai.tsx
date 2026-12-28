import { useState } from 'preact/hooks';
import { arSaugo, istrinkViska, keisk, useBusena, type Nustatymai } from '../saugykla.ts';
import { Antraste } from './bendra.tsx';
import { Ikona } from './ikonos.tsx';

const TEKSTAS: [Nustatymai['tekstas'], string][] = [['iprastas', 'Įprastas'], ['didelis', 'Didelis'], ['labai_didelis', 'Labai didelis']];
const TEMA: [Nustatymai['tema'], string][] = [['sistemos', 'Kaip telefone ar kompiuteryje'], ['sviesi', 'Šviesi'], ['tamsi', 'Tamsi']];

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
      <h2>Tavo duomenys</h2>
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
