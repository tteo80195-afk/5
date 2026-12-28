import { useState } from 'preact/hooks';
import { atsakoRaktas, beAtsakymu, NEZINAU } from '../variklis/medis.ts';
import type { Planas } from '../variklis/planas.ts';
import { keiskByla, type Byla } from '../saugykla.ts';
import { dataEkranui } from './bendra.tsx';
import { Ikona } from './ikonos.tsx';
import { DatosKlausimas } from './vedlys.tsx';

/** Bylos eiga: žmogus grįžta ir pasako, ką atsakė kita pusė. Planas persiskaičiuoja, o raštas parenkamas kitas. */
export function KitaPuse({ b, p, atverta }: { b: Byla; p: Planas; atverta: boolean }) {
  const { eiga, zingsniai } = p.padetis;
  const [id, setId] = useState<string>();
  const a = eiga?.atsakymai.find((x) => x.id === id);
  const irasyk = (diena: string) => {
    const raktas = atsakoRaktas(zingsniai.length + 1);
    setId(undefined);
    keiskByla(b.id, (x) => ({ atsakymai: { ...x.atsakymai, [raktas]: a!.id, [`${raktas}_data`]: diena } }));
  };
  return (
    <section id="atsakas" tabIndex={-1} class="kita-puse" aria-label="Ką atsakė kita pusė">
      {zingsniai.length > 0 && (
        <ul class="kas-atsakyta">{zingsniai.map((z, n) => (
          <li key={n}><span>{z.eiga.klausimas} <strong>{z.atsakas.tekstas}</strong>{z.diena !== NEZINAU && <> ({dataEkranui(z.diena).replace(/\.$/, '')}.)</>}</span>
            <button type="button" class="tekstinis" onClick={() => keiskByla(b.id, (x) => ({ atsakymai: beAtsakymu(x.atsakymai, n) }))}>Keisti<span class="sr"> atsakymą: {z.eiga.klausimas}</span></button></li>
        ))}</ul>
      )}
      {eiga && (
        <details open={atverta}>
          <summary><span><strong>{eiga.klausimas}</strong><small>Kai sulauksi atsakymo, grįžk čia. Planą pakeisime ir paruošime kitą raštą.</small></span></summary>
          {!a ? (
            <ul class="atsakymai">{eiga.atsakymai.map((x) => (
              <li key={x.id}><button type="button" onClick={() => setId(x.id)}><span><strong>{x.tekstas}</strong>{x.paaiskinimas && <small>{x.paaiskinimas}</small>}</span><Ikona v="rodykle" /></button></li>
            ))}</ul>
          ) : (
            <div class="atsako-diena">
              <h3>{a.diena}</h3>
              <DatosKlausimas key={a.id} k={{ riba: 'praeitis', nezinau: 'taip' }} pradine={undefined} atsakyk={irasyk} />
              <button type="button" class="tekstinis" onClick={() => setId(undefined)}>Pasirinkti kitą atsakymą</button>
            </div>
          )}
        </details>
      )}
    </section>
  );
}
