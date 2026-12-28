import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import duomenys from 'virtual:duomenys';
import type { Busena, Institucija, Teiginys } from '../variklis/tipai.ts';
import { dataZodziais, siandien } from '../variklis/datos.ts';
import { arDirba, vilniausMinutes } from '../variklis/darbolaikas.ts';
import { arSenas, busenaDabar, nebegalioja, terminoBukle, verta } from '../variklis/terminai.ts';
import type { Planas } from '../variklis/planas.ts';
import type { Byla } from '../saugykla.ts';
import { Ikona } from './ikonos.tsx';

export const situacija = (id: string) => duomenys.situacijos.find((s) => s.id === id);

/** Tolimas terminas (metai banko klaidai ginčyti) prie „skambink dabar“ tik klaidintų, kad laiko yra. */
export const artimiausiasTerminas = (p: Planas, b: Byla) => p.terminai.find((t) =>
  t.tipas === 'data' && !t.aprasas.kito && !b.atlikta.includes(`t:${t.aprasas.id}`) && terminoBukle(t.rezultatas!.data, siandien()).liko <= 100);

/** Kiekvieno ekrano antraštė: gauna fokusą, kad ekrano skaitytuvas perskaitytų, kur atsidūrei. */
export function Antraste({ children, pavadinimas, klase }: { children: ComponentChildren; pavadinimas: string; klase?: string }) {
  const r = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    document.title = `${pavadinimas} – Ką daryti, kai...`;
    if (document.body.dataset.narsyta) r.current?.focus({ preventScroll: true });
    scrollTo(0, 0);
  }, [pavadinimas]);
  return <h1 ref={r} tabIndex={-1} class={klase}>{children}</h1>;
}

/** Pakeitus tą patį ekraną paspaustas mygtukas dingsta. Kad fokusas nenukristų į puslapio pradžią, jis pereina į antraštę. */
export const fokusasAntrastei = () => setTimeout(() => { if (!document.activeElement || document.activeElement === document.body) document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true }); }, 50);

/** Sklandus slinkimas tik tiems, kurie judesio neatsisakė. */
export const slinkimas = (): ScrollBehavior => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

/** Data ekranui: skaičius neatskiriamas nuo „m.“ ir „d.“ eilutės lūžyje. */
export const dataEkranui = (d: string) => dataZodziais(d).replace(/ (?=m\.|d\.|\d)/g, '\u00a0');

const BUSENOS: Record<Busena, { trumpai: string; ilgai: string }> = {
  patikrinta: { trumpai: 'patikrinta', ilgai: 'Perskaityta oficialiame puslapyje' },
  is_istraukos: { trumpai: 'pasitikrink', ilgai: 'Matyta tik oficialaus šaltinio ištrauka, visas puslapis neperskaitytas. Prieš remiantis pasitikrink' },
  nepatikrinta: { trumpai: 'nepatikrinta', ilgai: 'Nepatikrinta. Nelaikyk to tikru faktu, kol nepasitikrinsi' },
};
export const Zyma = ({ b }: { b: Busena }) => <span class={`zyma zyma-${b}`}>{BUSENOS[b].trumpai}</span>;

export const Isorine = ({ href, children, klase }: { href: string; children: ComponentChildren; klase?: string }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" class={klase}>{children}<span class="sr"> (atsidarys naujame lange)</span></a>
);

export const TeiginioTekstas = ({ t }: { t: Teiginys }) => (
  <>
    <p>{t.teiginys}</p>
    <p class="smulku">
      {t.nuoroda ? <Isorine href={t.nuoroda}>{[t.aktas, t.straipsnis].filter(Boolean).join(', ') || 'Oficialus puslapis'}</Isorine> : [t.aktas, t.straipsnis].filter(Boolean).join(', ')}
      {' '}<Zyma b={busenaDabar(t, siandien())} /><span class="tik-ekranui"><br />
      {t.skaityta ? `Perskaityta įstatymo tekste neoficialioje svetainėje ${t.skaityta}. ${t.nuoroda?.includes(t.skaityta) ? 'Ten veda ir nuoroda' : 'Nuoroda veda į oficialų šaltinį, bet jo patys neatidarėme'}` : BUSENOS[t.busena].ilgai} ({dataZodziais(t.data)}).{nebegalioja(t, siandien()) ? ` Tikrinome taisykles, kurios galiojo iki ${dataZodziais(t.galioja_iki!)} Ar jos nepasikeitė, pasitikrink.` : arSenas(t, siandien()) && ' Tai buvo seniai, todėl pasitikrink iš naujo.'}</span>
    </p>
  </>
);

/** Ten, kur suklydus kainuotų daug, o dviejų šaltinių neradome. */
export const TeisininkasSiandien = ({ ids, kodel }: { ids: string[] | undefined; kodel?: string }) => (ids?.some((id) => duomenys.teiginiai[id]?.teisininkas_siandien)
  ? <p class="teisininkas-siandien"><strong>Pasitikslink su teisininku šiandien.</strong> {kodel} <a href="#/pagalba">Kaip tai padaryti nemokamai</a></p> : null);

const RIMTUMAS: Busena[] = ['patikrinta', 'is_istraukos', 'nepatikrinta'];
/** `tekstas` – prie ko rodoma: jei jame nėra nei skaičiaus, nei teisės, žyma lieka tik viduje, prie paties teiginio. */
export function Saltiniai({ ids, i, tekstas }: { ids: string[] | undefined; i?: Institucija | undefined; tekstas?: string }) {
  const t = (ids ?? []).map((id) => duomenys.teiginiai[id]!).filter(Boolean);
  if (!t.length && !i) return null;
  const blogiausia = RIMTUMAS[Math.max(...t.map((x) => RIMTUMAS.indexOf(busenaDabar(x, siandien()))))];
  const zyma = blogiausia && blogiausia !== 'patikrinta' && (tekstas === undefined || verta(tekstas)) ? <Zyma b={blogiausia} /> : null;
  const kuo = t.length > 0 && <ul>{t.map((x) => <li key={x.id}><TeiginioTekstas t={x} /></li>)}</ul>;
  // Prie „Kur kreiptis: Skolininkas“ tikrinti nėra ko: žyma stovi prie teiginio, o prie įstaigos – tik jei nepatikrinti jos kontaktai.
  const atskirai = !!i && i.busena === 'patikrinta' && !!zyma;
  return (
    <>
      <details class="saltinis">
        <summary>{i ? `Kur kreiptis: ${i.pavadinimas}` : 'Kuo remiamės'}{!atskirai && zyma}</summary>
        {i && <InstitucijaKortele i={i} />}
        {i && !atskirai && t.length > 0 && <p><strong>Kuo remiamės</strong></p>}
        {!atskirai && kuo}
      </details>
      {atskirai && <details class="saltinis"><summary>Kuo remiamės{zyma}</summary>{kuo}</details>}
    </>
  );
}

export const telHref = (t: string) => `tel:${t.replace(/[^+\d]/g, '')}`;

/** Popieriuje mygtuko nepaspausi, todėl numeris ir adresas atspausdinami žodžiais. */
export const KontaktasSpaudai = ({ i, vardas }: { i: Institucija; vardas?: boolean }) => {
  const k = [vardas && i.pavadinimas, i.telefonas && `tel. ${i.telefonas}`, i.nuoroda?.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')].filter(Boolean);
  return k.length ? <p class="tik-spaudai">{vardas && 'Kur kreiptis: '}{k.join(', ')}</p> : null;
};

/** Pagal skelbiamas valandas ir Vilniaus laiką: ar dabar verta skambinti. */
function DarboLaikas({ l }: { l: NonNullable<Institucija['darbo_laikas']> }) {
  const x = arDirba(l, siandien(), vilniausMinutes());
  return <p class={`darbo-laikas tik-ekranui ${x.dirba ? 'dirba' : 'nedirba'}`}><strong>{x.tekstas}</strong></p>;
}

export function InstitucijaKortele({ i }: { i: Institucija }) {
  return (
    <div class="institucija">
      <p><strong>{i.pavadinimas}</strong>{i.busena !== 'patikrinta' && i.telefonas && <> <Zyma b={i.busena} /></>}<br />{i.ka_daro}</p>
      <KontaktasSpaudai i={i} />
      {i.telefonas && i.darbo_laikas && <DarboLaikas l={i.darbo_laikas} />}
      <div class="mygtukai">
        {i.telefonas && <a class="mygtukas antrinis" href={telHref(i.telefonas)}><Ikona v="ragelis" />{i.telefonas}</a>}
        {i.nuoroda && <Isorine klase="mygtukas antrinis" href={i.nuoroda}>Atidaryti puslapį</Isorine>}
      </div>
      {i.busena !== 'patikrinta' && <p class="smulku">{i.busena === 'nepatikrinta' ? 'Kontaktų nepatikrinome.' : 'Kontaktus radome paieškoje, pačios svetainės atidaryti nepavyko.'} Jei nepavyksta susisiekti, ieškok įstaigos svetainėje.</p>}
    </div>
  );
}

/** Failo atidavimas naršyklei; adresas atlaisvinamas vėliau, nes „Safari“ skaito jį ne iškart. */
export function atsisiusk(turinys: Blob, vardas: string) {
  const url = URL.createObjectURL(turinys);
  const a = Object.assign(document.createElement('a'), { href: url, download: vardas });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
