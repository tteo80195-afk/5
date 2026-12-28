import { useRef } from 'preact/hooks';

/** Pagalbininko režimas: vaikas ar kaimynas pildo už kitą žmogų. */
const LAUKAI: [string, string, string][] = [
  ['vardas', 'Kam padedi? Vardas ir pavardė', 'Vardenė Pavardenė'],
  ['padejejas', 'Kuo tu vardu', 'Vardenis'],
  ['padejejo_tel', 'Tavo telefonas (bus ant atspausdinto lapo)', '+370 600 00000'],
];

export function UzKita({ uz, mirtis, keisti }: { mirtis?: boolean; uz: Record<string, string> | undefined; keisti: (uz: Record<string, string> | undefined) => void }) {
  // Netyčia nuėmus varnelę ir vėl uždėjus, įrašyti duomenys sugrįžta.
  const buvo = useRef<Record<string, string>>({});
  if (uz) buvo.current = uz;
  return (
    <div class="uz">
      <label class="uz-jungiklis"><input type="checkbox" checked={!!uz} onChange={(e) => keisti(e.currentTarget.checked ? buvo.current : undefined)} /><span>Pildau už kitą žmogų<small>{mirtis ? 'Už tą, kuris tvarko reikalus. Mirusio žmogaus vardo čia nerašyk' : 'Pavyzdžiui, už močiutę ar senelį'}</small></span></label>
      {uz && (
        <div class="uz-laukai">
          <p class="smulku">Dokumentai bus šio žmogaus vardu, o tavo duomenys kituose planuose nepasikeis.</p>
          {LAUKAI.map(([id, t, pvz]) => (
            <div class="laukas" key={id}>
              <label for={`uz-${id}`}>{t}</label>
              <input id={`uz-${id}`} value={uz[id] ?? ''} placeholder={pvz} autocomplete="off" inputMode={id === 'padejejo_tel' ? 'tel' : 'text'} onInput={(e) => keisti({ ...uz, [id]: e.currentTarget.value })} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
