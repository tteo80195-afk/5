import type { Kalba, Krize } from '../variklis/tipai.ts';
import { Ikona } from './ikonos.tsx';

export function KrizesKortele({ k, kalba, kitka }: { k: Krize; kalba?: Kalba | undefined; kitka: () => void }) {
  return (
    <section class="krize" aria-labelledby="krize-h">
      <h2 id="krize-h">{k.antraste}</h2>
      {kalba && <p class="krize-tekstas" lang={kalba.id}><strong>{kalba.krize}</strong></p>}
      <p class="krize-tekstas">{k.tekstas}</p>
      <ul>
        {k.kontaktai.map((x) => (
          <li key={x.tel}>
            <a class="skambutis" href={`tel:${x.tel}`} aria-label={`Skambinti: ${x.vardas}, ${x.rodyti}`}>
              <Ikona v="ragelis" /><span><strong>{x.rodyti}</strong> {x.vardas}</span>
            </a>
            <small>{x.kada}</small>
          </li>
        ))}
      </ul>
      <div class="krize-dabar">
        <p>{k.dabar}</p>
        <a class="mygtukas pavojingas" href="tel:112">Skambinti 112</a>
        {k.sms && <a class="mygtukas antrinis" href="sms:112">Rašyti SMS 112</a>}
      </div>
      {!k.situacija && <button type="button" class="tekstinis" onClick={kitka}>Ieškau kitko</button>}
    </section>
  );
}
