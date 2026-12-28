import duomenys from 'virtual:duomenys';
import type { Busena } from '../variklis/tipai.ts';
import { Antraste, TeiginioTekstas, Zyma } from './bendra.tsx';

export function Saltiniu() {
  const visi = Object.values(duomenys.teiginiai);
  const kiek = (b: Busena) => visi.filter((t) => t.busena === b).length;
  const grupes: [string, string][] = [['bendra', 'Bendros taisyklės'], ...duomenys.situacijos.map((s): [string, string] => [s.id, s.pavadinimas])];
  return (
    <div class="siauras">
      <Antraste pavadinimas="Šaltiniai">Šaltiniai ir kas patikrinta</Antraste>
      <p>Kiekvienas teisinis teiginys turi šaltinį, patikrinimo datą ir žymą. Žymos reiškia:</p>
      <ul class="zymos">
        <li><Zyma b="patikrinta" /> Perskaitėme visą tekstą: oficialiame puslapyje arba, jei jo atidaryti nepavyko, neoficialioje įstatymų svetainėje. Antruoju atveju prie teiginio parašyta, kurioje. Tokių: {kiek('patikrinta')}, iš jų neoficialioje svetainėje {visi.filter((t) => t.skaityta && t.busena === 'patikrinta').length}.</li>
        <li><Zyma b="is_istraukos" /> Matėme oficialaus šaltinio ištrauką paieškoje, bet paties puslapio atidaryti nepavyko. Datos rodomos kaip preliminarios. Tokių: {kiek('is_istraukos')}.</li>
        <li><Zyma b="nepatikrinta" /> Patvirtinti nepavyko. Tokių terminų datomis nerodome. Tokių: {kiek('nepatikrinta')}.</li>
      </ul>
      <p>Įstatymai keičiasi. Prieš rimtą žingsnį atidaryk šaltinį ir pasitikrink, ar taisyklė tebegalioja.</p>
      {grupes.map(([id, vardas]) => {
        const t = visi.filter((x) => x.id.startsWith(`${id}-`));
        return t.length > 0 && (
          <details key={id} class="visi-saltiniai">
            <summary>{vardas} ({t.length})</summary>
            <ul>{t.map((x) => <li key={x.id}><TeiginioTekstas t={x} /></li>)}</ul>
          </details>
        );
      })}
    </div>
  );
}
