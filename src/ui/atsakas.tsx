import { useEffect, useRef, useState } from 'preact/hooks';
import { arData, siandien } from '../variklis/datos.ts';
import { arSiuntimoDiena, atsakoRaktas, beAtsakymu, NEZINAU } from '../variklis/medis.ts';
import type { Planas } from '../variklis/planas.ts';
import { keiskByla, type Byla } from '../saugykla.ts';
import { dataEkranui, fokusasAntrastei, slinkimas } from './bendra.tsx';
import { Ikona } from './ikonos.tsx';
import { DatosKlausimas } from './vedlys.tsx';

/** Bylos eiga: žmogus grįžta ir pasako, ką atsakė kita pusė. Planas persiskaičiuoja, o raštas parenkamas kitas. */
export function KitaPuse({ b, p, atverta }: { b: Byla; p: Planas; atverta: boolean }) {
  const { eiga, zingsniai } = p.padetis;
  const [id, setId] = useState<string>();
  const a = eiga?.atsakymai.find((x) => x.id === id);
  const antraste = useRef<HTMLHeadingElement>(null), sarasas = useRef<HTMLUListElement>(null), buvo = useRef(false);
  // Paspaustas mygtukas dingsta, todėl fokusą perkeliame ten, kur žmogus tęsia.
  // Naršyklė pati atsuktų tik tiek, kad matytųsi klausimo kraštas, o datos laukas liktų žemiau ekrano.
  useEffect(() => { if (id) { antraste.current?.focus({ preventScroll: true }); antraste.current?.scrollIntoView({ behavior: slinkimas(), block: 'start' }); } else if (buvo.current) sarasas.current?.querySelector('button')?.focus(); buvo.current = !!id; }, [id]);
  // Atsakymas negali būti ankstesnis už tai, kas jau įvyko. Bet kai klausiame pirmo rašto dienos (`dienai`), ji visada ankstesnė už atsakymą į jį.
  const medzio = Object.entries(b.atsakymai).filter(([k]) => !k.startsWith('atsakas')).map(([, v]) => v);
  const ankstesnes = zingsniai.length && !a?.dienai ? [zingsniai.at(-1)!.diena] : medzio;
  const nuo = ankstesnes.filter((x) => arData(x) && x <= siandien()).sort()[0];
  const irasyk = (diena: string) => {
    fokusasAntrastei();
    const raktas = atsakoRaktas(zingsniai.length + 1);
    setId(undefined);
    keiskByla(b.id, (x) => ({ atsakymai: { ...x.atsakymai, [raktas]: a!.id, [`${raktas}_data`]: diena } }));
    // Nauja antraštė pati pakelia puslapį į viršų, bet planas gali likti ir su ta pačia.
    scrollTo(0, 0);
  };
  return (
    <section id="atsakas" tabIndex={-1} class="kita-puse" aria-label="Ką atsakė kita pusė">
      {zingsniai.length > 0 && (
        <ul class="kas-atsakyta">{zingsniai.map((z, n) => (
          <li key={n}><span>{z.eiga.klausimas} <strong>{z.atsakas.tekstas}</strong>{z.diena !== NEZINAU && <> ({arSiuntimoDiena(z) && 'kreipeisi '}{dataEkranui(z.diena).replace(/\.$/, '')}.)</>}</span>
            <button type="button" class="tekstinis" onClick={() => { fokusasAntrastei(); keiskByla(b.id, (x) => ({ atsakymai: beAtsakymu(x.atsakymai, n) })); }}>Keisti<span class="sr"> atsakymą: {z.eiga.klausimas}</span></button></li>
        ))}</ul>
      )}
      {eiga && (
        <details open={atverta}>
          <summary><span><strong>{eiga.klausimas}</strong><small>Kai sulauksi atsakymo, grįžk čia. Planą pakeisime ir paruošime kitą raštą.</small></span></summary>
          {!a ? (
            <ul class="atsakymai" ref={sarasas}>{eiga.atsakymai.map((x) => (
              <li key={x.id}><button type="button" onClick={() => setId(x.id)}><span><strong>{x.tekstas}</strong>{x.paaiskinimas && <small>{x.paaiskinimas}</small>}</span><Ikona v="rodykle" /></button></li>
            ))}</ul>
          ) : (
            <div class="atsako-diena">
              <h3 ref={antraste} tabIndex={-1}>{a.diena}</h3>
              <DatosKlausimas key={a.id} k={{ riba: 'praeitis', nezinau: 'taip', nuo }} pradine={undefined} atsakyk={irasyk} />
              <button type="button" class="tekstinis" onClick={() => setId(undefined)}>Pasirinkti kitą atsakymą</button>
            </div>
          )}
        </details>
      )}
    </section>
  );
}
