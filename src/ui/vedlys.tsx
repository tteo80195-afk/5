import { useEffect, useState } from 'preact/hooks';
import { eik, likoDaugiausia, NEZINAU, pasirinkti, tikKelio } from '../variklis/medis.ts';
import { arData, dataZodziais, pridekDienu, siandien } from '../variklis/datos.ts';
import type { Klausimas } from '../variklis/tipai.ts';
import { gauk, keisk, type Byla, type Juodrastis } from '../saugykla.ts';
import { Antraste, situacija } from './bendra.tsx';
import { Ikona } from './ikonos.tsx';
import { KasPerkelta } from './susije.tsx';
import { UzKita } from './uz.tsx';
import { NeraEkrano } from './programa.tsx';

export const naujasId = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, '0')).join('');

export function Vedlys({ id }: { id: string; zingsnis: number | undefined }) {
  const s = situacija(id);
  if (!s) return <NeraEkrano />;
  const { bylos, juodrasciai } = gauk();
  const saugomas = juodrasciai[id];
  // Adrese yra ir bylos numeris: grįžus naršyklės mygtuku atsiveria ta byla, o ne vėliausia tos pačios rūšies.
  const [, , , adresoZingsnis, adresoByla] = location.hash.split('/');
  const norimas = adresoZingsnis === undefined ? undefined : Number(adresoZingsnis) || 0;
  const baigta = (b: string | undefined) => bylos.find((x) => x.id === b);
  const juodrastis: Juodrastis = (() => {
    if (adresoByla) {
      const b = baigta(adresoByla);
      return saugomas?.byla === adresoByla ? saugomas : { atsakymai: b?.atsakymai ?? {}, byla: adresoByla, uz: b?.uz };
    }
    // Atėjus iš pradžios baigtas planas ar pusiau pildytas kito žmogaus klausimynas netęsiamas: pradedama iš naujo.
    if (saugomas && (norimas !== undefined || !(baigta(saugomas.byla) || saugomas.uz))) return saugomas;
    return { atsakymai: {} };
  })();
  const { kelias, dabar } = eik(s, juodrastis.atsakymai);
  const n = Math.min(norimas ?? 0, dabar.tipas === 'klausimas' ? kelias.length : kelias.length - 1);
  const klId = kelias[n] ?? dabar.id;
  const k = s.klausimai[klId]!;

  /** Nuo pirmo paspaudimo klausimynas turi savo numerį, ir jis lieka naršyklės istorijoje. */
  const rasyk = (x: Partial<Juodrastis>): string => {
    const byla = juodrastis.byla ?? naujasId();
    if (adresoByla !== byla) history.replaceState(null, '', `#/s/${id}/${n}/${byla}`);
    keisk((b) => ({ juodrasciai: { ...b.juodrasciai, [id]: { ...juodrastis, ...x, byla } } }));
    return byla;
  };
  const atsakyk = (reiksme: string) => {
    // Pakeitus atsakymą, tolesni klausimai užduodami iš naujo, bet ankstesni pasirinkimai lieka pažymėti.
    const visi = { ...juodrastis.atsakymai, [klId]: reiksme };
    const e = eik(s, visi);
    if (e.dabar.tipas === 'klausimas' || e.kelias.length > n + 1) {
      location.hash = `#/s/${id}/${n + 1}/${rasyk({ atsakymai: visi })}`;
      return;
    }
    const sena = baigta(juodrastis.byla), tik = tikKelio(s, visi);
    // Niekas nepasikeitė: lieka ir tai, ką atsakė kita pusė.
    const tas = !!sena && JSON.stringify(tikKelio(s, sena.atsakymai)) === JSON.stringify(tik);
    const atsakymai = tas ? sena.atsakymai : tik;
    const bylosId = rasyk({ atsakymai });
    const byla: Byla = sena ? { ...sena, atsakymai, uz: juodrastis.uz, sukurta: tas ? sena.sukurta : siandien() } : { id: bylosId, situacija: id, atsakymai, sukurta: siandien(), atlikta: [], dokumentai: {}, priminimai: [], uz: juodrastis.uz, ...(juodrastis.perkelta ? { perkelta: juodrastis.perkelta } : {}) };
    keisk((b) => ({ bylos: sena ? b.bylos.map((x) => (x.id === byla.id ? byla : x)) : [byla, ...b.bylos] }));
    location.hash = `#/byla/${byla.id}`;
  };

  const liko = likoDaugiausia(s, klId);
  return (
    <div class="siauras vedlys">
      <p class="kelrodis">
        <a href={n ? `#/s/${id}/${n - 1}${juodrastis.byla ? `/${juodrastis.byla}` : ''}` : '#/'}><Ikona v="atgal" />{n ? 'Ankstesnis klausimas' : 'Visos situacijos'}</a>
      </p>
      {n === 0 && s.pavojus && <p class="pavojus"><Ikona v="ispejimas" /><span>{s.pavojus} <a href="tel:112"><strong>Skambinti 112</strong></a></span></p>}
      {juodrastis.perkelta && <KasPerkelta s={s} j={juodrastis} atverta={kelias.every((x) => juodrastis.perkelta!.klausimai.includes(x))} />}
      <p class="tema">{s.pavadinimas}</p>
      <Antraste key={klId} pavadinimas={k.klausimas}>{k.klausimas}</Antraste>
      {juodrastis.uz && n > 0 && <p class="uz-zyma">Pildai už: <strong>{juodrastis.uz.vardas?.trim() || 'kitą žmogų'}</strong>. Atsakyk taip, kaip atsakytų tas žmogus.</p>}
      {k.pagalba && <p class="paaiskinimas">{k.pagalba}</p>}
      {k.tipas === 'data'
        ? <DatosKlausimas key={klId} k={k} pradine={juodrastis.atsakymai[klId]} atsakyk={atsakyk} />
        : k.tipas === 'keli' ? <KeliuKlausimas key={klId} k={k} pradine={juodrastis.atsakymai[klId]} atsakyk={atsakyk} />
        : (
          <ul class="atsakymai">
            {k.atsakymai!.map((a) => (
              <li key={a.id}>
                <button type="button" class={juodrastis.atsakymai[klId] === a.id ? 'pasirinktas' : undefined} aria-pressed={juodrastis.atsakymai[klId] === undefined ? undefined : juodrastis.atsakymai[klId] === a.id} onClick={() => atsakyk(a.id)}>
                  <span><strong>{a.tekstas}</strong>{a.paaiskinimas && <small>{a.paaiskinimas}</small>}
                    {juodrastis.atsakymai[klId] === a.id && <small>Tai pasirinkai anksčiau.</small>}</span>
                  <Ikona v="rodykle" />
                </button>
              </li>
            ))}
          </ul>
        )}
      {n === 0 && <UzKita mirtis={id === 'mirtis'} uz={juodrastis.uz} keisti={(uz) => rasyk({ uz })} />}
      <p class="pazanga">{liko === 1 ? 'Tai paskutinis klausimas.' : `Liko daugiausia ${liko} ${liko < 10 ? 'klausimai' : 'klausimų'}.`}</p>
    </div>
  );
}

function KeliuKlausimas({ k, pradine, atsakyk }: { k: Klausimas; pradine: string | undefined; atsakyk: (d: string) => void }) {
  const [v, setV] = useState<string[]>(pradine ? pasirinkti(pradine) : []);
  const [klaida, setKlaida] = useState('');
  // „Niekas netinka“ ir kiti atsakymai vienas kitą panaikina.
  const zymek = (id: string) => { setKlaida(''); setV((x) => (x.includes(id) ? x.filter((y) => y !== id) : id === 'ne' ? ['ne'] : [...x.filter((y) => y !== 'ne'), id])); };
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); if (!v.length) return setKlaida('Pažymėk bent vieną. Jei niekas netinka, pažymėk paskutinį.'); atsakyk(k.atsakymai!.map((a) => a.id).filter((id) => v.includes(id)).join(',')); }}>
      <fieldset class="keli"><legend class="sr">{k.klausimas}</legend>
        {k.atsakymai!.map((a) => <label key={a.id}><input type="checkbox" checked={v.includes(a.id)} onChange={() => zymek(a.id)} /><span>{a.tekstas}</span></label>)}
      </fieldset>
      <p class="klaida" role="alert">{klaida}</p>
      <button type="submit" class="mygtukas">Toliau</button>
    </form>
  );
}

export function DatosKlausimas({ k, pradine, atsakyk }: { k: Pick<Klausimas, 'riba' | 'nezinau'> & { nuo?: string | undefined }; pradine: string | undefined; atsakyk: (d: string) => void }) {
  const sand = siandien();
  const [v, setV] = useState(pradine && arData(pradine) ? pradine : '');
  const [klaida, setKlaida] = useState('');
  useEffect(() => setKlaida(''), [v]);
  const tikrink = (d: string) => {
    if (!arData(d)) return 'Pasirink dieną kalendoriuje arba įrašyk visą datą.';
    if (d < '1990-01-01' || d > '2100-01-01') return 'Patikrink metus.';
    if (k.riba === 'praeitis' && d > sand) return `Ši data dar neatėjo. Šiandien ${dataZodziais(sand)}`;
    if (k.nuo && d < k.nuo) return `Ši diena per ankstyva. Jau nurodei, kad ${dataZodziais(k.nuo).replace(/\.$/, '')}. kažkas įvyko anksčiau. Patikrink datą.`;
    if (k.riba === 'ateitis' && d < sand) return `Ši data jau praėjo. Šiandien ${dataZodziais(sand)}`;
    return '';
  };
  const greiti: [string, string][] = k.riba === 'ateitis'
    ? [['Šiandien', sand], ['Rytoj', pridekDienu(sand, 1)]]
    : [['Šiandien', sand], ['Vakar', pridekDienu(sand, -1)]];
  return (
    <form class="datos-forma" noValidate onSubmit={(e) => {
      e.preventDefault();
      // Skaitome patį lauką: labai greitai paspaudus būsena `v` dar gali būti sena.
      const d = e.currentTarget.querySelector<HTMLInputElement>('input[type=date]')?.value || v, kl = tikrink(d);
      kl ? setKlaida(kl) : atsakyk(d);
    }}>
      <div class="mygtukai">
        {greiti.map(([t, d]) => <button key={t} type="button" class="mygtukas antrinis" onClick={() => atsakyk(d)}>{t}</button>)}
      </div>
      <label for="data">Arba pasirink dieną</label>
      <input id="data" type="date" value={v} min="1990-01-01" max={k.riba === 'praeitis' ? sand : undefined} aria-invalid={!!klaida} aria-describedby="data-klaida data-zodziais" onInput={(e) => setV(e.currentTarget.value)} />
      <p id="data-zodziais" class="smulku">{arData(v) ? dataZodziais(v) : ''}</p>
      <p id="data-klaida" class="klaida" role="alert">{klaida}</p>
      <div class="mygtukai">
        <button type="submit" class="mygtukas">Toliau</button>
        {k.nezinau && <button type="button" class="mygtukas antrinis" onClick={() => atsakyk(NEZINAU)}>Tikslios dienos nežinau</button>}
      </div>
    </form>
  );
}
