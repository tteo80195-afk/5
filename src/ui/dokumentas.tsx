import { useMemo, useState } from 'preact/hooks';
import duomenys from 'virtual:duomenys';
import { siandien } from '../variklis/datos.ts';
import { datosKlaida, kaipTekstas, rastoReiksmes, SIUNTEJAS, siuntejoLaukai, trukstami, uzpildyk, type ParuostasDokumentas } from '../variklis/dokumentas.ts';
import { laukoPastaba } from '../variklis/laukai.ts';
import { dokumentoPlanas } from '../variklis/planas.ts';
import { tinka } from '../variklis/medis.ts';
import type { Laukas } from '../variklis/tipai.ts';
import { keisk, keiskByla, useBusena } from '../saugykla.ts';
import { Antraste, atsisiusk, situacija } from './bendra.tsx';
import { bylosPlanas } from './bylos.tsx';
import { Ikona } from './ikonos.tsx';
import { NeraEkrano } from './programa.tsx';

const UZ_KITA: Record<string, string> = { vardas: 'Vardas ir pavardė to, kuriam padedi', adresas: 'Šio žmogaus adresas', telefonas: 'Telefonas atsakymui', pastas: 'El. paštas atsakymui' };
/** Pildant už kitą žmogų „Tavo asmens kodas“ reikštų padėjėjo kodą. */
const uzKita = (l: Laukas): Laukas => ({ ...l, etikete: UZ_KITA[l.id] ?? l.etikete.replace(/^Tavo (.)/, (_, r: string) => `Šio žmogaus ${r}`) });

async function sriftas(vardas: string) {
  // Vieno failo versijoje (irankiai/vienas-failas.ts) šriftas guli pačiame puslapyje: iš file:// atsisiųsti nieko negalima.
  const vietoje = document.getElementById(`sriftas-${vardas}`)?.textContent;
  if (vietoje) return Uint8Array.from(atob(vietoje), (z) => z.charCodeAt(0));
  const a = await fetch(`./sriftai/dokumentas-${vardas}.ttf`);
  if (!a.ok) throw new Error('Nepavyko įkelti šrifto');
  return a.arrayBuffer();
}

export function DokumentoEkranas({ bylosId, dokId }: { bylosId: string; dokId: string }) {
  const { bylos, siuntejas } = useBusena();
  const [pranesimas, setPranesimas] = useState<{ tekstas: string; klaida?: boolean }>({ tekstas: '' });
  const [ruosiama, setRuosiama] = useState(false);
  const [rasomas, setRasomas] = useState<string>();
  /** Asmens kodas gyvena tik šiame ekrane: į saugyklą jo nerašome. */
  const [jautrus, setJautrus] = useState<Record<string, string>>({});
  const b = bylos.find((x) => x.id === bylosId);
  const planas = useMemo(() => b && bylosPlanas(b), [b]);
  const p = useMemo(() => dokumentoPlanas(planas, dokId), [planas, dokId]);
  const visas = p?.dokumentai.find((x) => x.id === dokId);
  if (!b || !planas || !p || !visas) return <NeraEkrano />;

  // Kas jau parašyta kitame šios bylos rašte (gavėjas, suma, sąskaita), antrą kartą nerašoma.
  const zmogus = b.uz ?? siuntejas;
  const reiksmes = { ...rastoReiksmes(visas, [...planas.dokumentai, ...planas.ankstesni], b, p.padetis, zmogus), ...jautrus };
  // Pasirinkus „sutinku dalimis“ ar „neatiduoda turto“, lieka tik tam pasirinkimui reikalingi laukai.
  const d = { ...visas, laukai: visas.laukai.filter((l) => tinka(l.kai, { ...reiksmes, ...p.atsakymai }, p.pabaigosId)) };
  const perkelta = d.laukai.filter((l) => b.perkelta?.laukai[l.id] && reiksmes[l.id] === b.perkelta.laukai[l.id]);
  const paruostas = uzpildyk(visas, reiksmes, p.atsakymai, p.pabaigosId, duomenys.teiginiai, siandien());
  const truksta = trukstami(d, reiksmes);
  const blogos = d.laukai.filter((l) => datosKlaida(l, reiksmes[l.id], siandien()));
  // Kol žmogus rašo, netrukdome: patikriname tik išėjus iš lauko.
  const tikrinami = [...siuntejoLaukai(d), ...d.laukai].filter((l) => l.id !== rasomas && laukoPastaba(l, reiksmes[l.id]));
  const pasiraso = `Pasirašyti turi ${b.uz?.vardas?.trim() || 'tas žmogus'}. Jei pasirašai tu, reikia įgaliojimo. Jį pridėk.`;

  const rasyk = (l: Laukas, v: string) => {
    setRasomas(l.id);
    if (l.nesaugoti) setJautrus((x) => ({ ...x, [l.id]: v }));
    else if (b.uz && SIUNTEJAS.some((x) => x.id === l.id)) keiskByla(b.id, (x) => ({ uz: { ...x.uz, [l.id]: v } }));
    else if (SIUNTEJAS.some((x) => x.id === l.id)) keisk((x) => ({ siuntejas: { ...x.siuntejas, [l.id]: v } }));
    else keiskByla(b.id, (x) => ({ dokumentai: { ...x.dokumentai, [dokId]: { ...x.dokumentai[dokId], [l.id]: v } } }));
  };
  const eksportuok = async (tipas: 'docx' | 'pdf') => {
    setRuosiama(true);
    try {
      let failas: Blob;
      if (tipas === 'docx') failas = await (await import('../variklis/docx.ts')).kaipDocx(paruostas);
      else {
        const [{ kaipPdf }, paprastas, storas] = await Promise.all([import('../variklis/pdf.ts'), sriftas('Regular'), sriftas('Bold')]);
        failas = new Blob([(await kaipPdf(paruostas, { paprastas, storas })) as Uint8Array<ArrayBuffer>], { type: 'application/pdf' });
      }
      atsisiusk(failas, `${d.id}.${tipas}`);
      setPranesimas({ tekstas: `Failas ${d.id}.${tipas} atsisiųstas. Ieškok jo atsisiuntimų aplanke.` });
    } catch {
      setPranesimas({ klaida: true, tekstas: 'Failo paruošti nepavyko. Bandyk dar kartą arba paspausk „Kopijuoti tekstą“.' });
    } finally { setRuosiama(false); }
  };
  const kopijuok = async () => {
    try { await navigator.clipboard.writeText(kaipTekstas(paruostas)); setPranesimas({ tekstas: 'Tekstas nukopijuotas. Gali įklijuoti į el. laišką.' }); }
    catch { setPranesimas({ klaida: true, tekstas: 'Naršyklė neleido kopijuoti. Atsisiųsk .docx arba PDF.' }); }
  };

  return (
    <div class="dokumento-ekranas">
      <p class="kelrodis"><a href={`#/byla/${b.id}`}><Ikona v="atgal" />Grįžti į planą</a></p>
      <Antraste pavadinimas={d.pavadinimas}>{d.pavadinimas}</Antraste>
      <p class="paaiskinimas">{d.paaiskinimas}</p>
      {b.uz && <p class="uz-zyma">Raštas bus šio žmogaus vardu: <strong>{b.uz.vardas?.trim() || 'įrašyk vardą žemiau'}</strong>. {pasiraso}</p>}
      <div class="dok-tinklelis">
        <form class="dok-forma" onSubmit={(e) => e.preventDefault()}>
          <h2>Įrašyk duomenis</h2>
          {perkelta.length > 0 && <p class="patikrink">Iš plano „{situacija(b.perkelta!.is)?.pavadinimas}“ perkėlėme: {perkelta.map((l) => l.etikete[0]!.toLowerCase() + l.etikete.slice(1)).join(', ')}. Patikrink ir pataisyk, jei netinka.</p>}
          <p class="smulku">Tekstas dokumente keičiasi iškart. Duomenys lieka tik šiame įrenginyje.</p>
          <fieldset><legend>{b.uz ? 'Apie žmogų, kuriam padedi' : 'Apie tave'}</legend>{[...siuntejoLaukai(d).map((l) => ({ ...l, ...(d.butini?.includes(l.id) ? { neprivalomas: false } : {}) })), ...d.laukai.filter((l) => l.apie_tave)].map((l) => (b.uz ? uzKita(l) : l)).map((l) => <LaukoIvestis key={l.id} l={l} v={reiksmes[l.id] ?? ''} rasyk={rasyk} pastaba={l.id === rasomas ? undefined : laukoPastaba(l, reiksmes[l.id])} baigta={() => setRasomas(undefined)} />)}</fieldset>
          <fieldset><legend>Apie tai, kas nutiko</legend>{d.laukai.filter((l) => !l.apie_tave).map((l) => <LaukoIvestis key={l.id} l={l} v={reiksmes[l.id] ?? ''} rasyk={rasyk} pastaba={l.id === rasomas ? undefined : laukoPastaba(l, reiksmes[l.id])} baigta={() => setRasomas(undefined)} />)}</fieldset>
        </form>
        <div class="dok-puse">
          <h2>Tavo dokumentas</h2>
          <Lapas p={paruostas} />
          <p class={truksta.length || blogos.length || tikrinami.length ? 'truksta' : 'viskas'} role="status">
            {tikrinami.length > 0 && `Dar kartą pažiūrėk: ${tikrinami.map((l) => (b.uz ? uzKita(l) : l)).map((l) => l.etikete[0]!.toLowerCase() + l.etikete.slice(1)).join(', ')}. `}
            {blogos.length > 0 && `Patikrink datą: ${blogos.map((l) => l.etikete[0]!.toLowerCase() + l.etikete.slice(1)).join(', ')}. `}
            {truksta.length ? `Dar neįrašyta: ${truksta.map((l) => (b.uz ? uzKita(l) : l)).map((l) => l.etikete[0]!.toLowerCase() + l.etikete.slice(1)).join(', ')}. Tuščios vietos liks brūkšniais, galėsi įrašyti ranka.` : !blogos.length && !tikrinami.length && 'Viskas įrašyta. Perskaityk dar kartą ir pasirašyk.'}
          </p>
          <div class="mygtukai">
            <button type="button" class="mygtukas" disabled={ruosiama} onClick={() => eksportuok('docx')}>Atsisiųsti Word (.docx)</button>
            <button type="button" class="mygtukas" disabled={ruosiama} onClick={() => eksportuok('pdf')}>Atsisiųsti PDF</button>
            <button type="button" class="mygtukas antrinis" onClick={kopijuok}>Kopijuoti tekstą</button>
            <button type="button" class="mygtukas antrinis" onClick={() => print()}><Ikona v="spausdinti" />Spausdinti</button>
          </div>
          <p class={pranesimas.klaida ? 'klaida' : 'pranesimas'} role="status">{ruosiama ? 'Ruošiama...' : pranesimas.tekstas}</p>
          <section class="pateikti">
            <h2>Kaip pateikti</h2>
            <ol>{b.uz && <li>{pasiraso}</li>}{d.kaip_pateikti.map((x) => <li key={x}>{x}</li>)}</ol>
          </section>
        </div>
      </div>
    </div>
  );
}

const AUTO: Record<string, 'name' | 'street-address' | 'tel' | 'email'> = { vardas: 'name', adresas: 'street-address', telefonas: 'tel', pastas: 'email' };

function LaukoIvestis({ l, v, rasyk, pastaba, baigta }: { l: Laukas; v: string; rasyk: (l: Laukas, v: string) => void; pastaba?: string | undefined; baigta: () => void }) {
  const id = `l-${l.id}`;
  const klaida = datosKlaida(l, v, siandien());
  const bendri = {
    id, value: v, placeholder: l.pvz, onBlur: baigta, 'aria-invalid': klaida || pastaba ? true : undefined, 'aria-describedby': [l.pagalba && `${id}-p`, klaida && `${id}-k`, pastaba && `${id}-t`].filter(Boolean).join(' ') || undefined,
    onInput: (e: { currentTarget: HTMLInputElement | HTMLTextAreaElement }) => rasyk(l, e.currentTarget.value),
  };
  return (
    <div class="laukas">
      {l.tipas === 'pasirinkimas'
        ? (
          <fieldset class="radijai"><legend>{l.etikete}</legend>
            {l.variantai!.map((x) => <label key={x.id}><input type="radio" name={id} checked={v === x.id} onChange={() => rasyk(l, x.id)} /><span>{x.tekstas}</span></label>)}
          </fieldset>
        ) : (
          <>
            <label for={id}>{l.etikete}{l.neprivalomas && <small> (nebūtina)</small>}</label>
            {l.pagalba && <p id={`${id}-p`} class="smulku">{l.pagalba}</p>}
            {l.tipas === 'ilgas' ? <textarea rows={4} {...bendri} />
              : l.tipas === 'data' ? <input type="date" {...bendri} />
                : <input type="text" inputMode={l.tipas === 'suma' ? 'decimal' : 'text'} autocomplete={AUTO[l.id] ?? 'off'} {...bendri} />}
            {klaida && <p id={`${id}-k`} class="klaida">{klaida}</p>}
            {pastaba && <p id={`${id}-t`} class="patikrink">{pastaba}</p>}
          </>
        )}
    </div>
  );
}

export const Lapas = ({ p }: { p: ParuostasDokumentas }) => (
  <div class="lapas" role="region" aria-label="Dokumento peržiūra" tabIndex={0}>
    <p>{p.siuntejas.map((x) => <span key={x}>{x}<br /></span>)}</p>
    <p>{p.gavejas.map((x) => <span key={x}>{x}<br /></span>)}</p>
    <p class="centras"><strong>{p.antraste}<br />{p.paantraste}</strong></p>
    <p class="centras">{p.data}</p>
    {p.turinys.map((b, i) => (b.tipas === 'skyrius' ? <p key={i} class="dok-skyrius"><strong>{b.tekstas}</strong></p> : b.tipas === 'pastraipa' ? <p key={i}>{b.tekstas}</p> : <ol key={i}>{b.eilutes.map((e) => <li key={e}>{e}</li>)}</ol>))}
    {p.priedai.length > 0 && <><p>PRIDEDAMA:</p><ol>{p.priedai.map((x) => <li key={x}>{x}</li>)}</ol></>}
    <p class="parasas">{p.parasas} ______________________ (parašas)</p>
  </div>
);
