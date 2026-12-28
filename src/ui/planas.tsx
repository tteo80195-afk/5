import type { ComponentChildren } from 'preact';
import { useMemo, useState } from 'preact/hooks';
import duomenys from 'virtual:duomenys';
import { arData, dataZodziais, dienosPavadinimas, siandien } from '../variklis/datos.ts';
import { icsKalendorius, type IcsIvykis } from '../variklis/ics.ts';
import { atsakymaiZodziais, eik } from '../variklis/medis.ts';
import { KADA_EILE, pirmiDarbai, type Planas, type PlanoTerminas, type PlanoVeiksmas } from '../variklis/planas.ts';
import { arSenas, busenaDabar, likoZodziais, terminoBukle, trukmeZodziais } from '../variklis/terminai.ts';
import type { Dokumentas, Kada } from '../variklis/tipai.ts';
import { keisk, keiskByla, useBusena, type Byla } from '../saugykla.ts';
import { Antraste, atsisiusk, situacija, dataEkranui, artimiausiasTerminas, InstitucijaKortele, KontaktasSpaudai, Saltiniai, TeiginioTekstas, TeisininkasSiandien, telHref } from './bendra.tsx';
import { bylosPlanas } from './bylos.tsx';
import { atleidimoDuomenys } from '../variklis/atleidimas.ts';
import { AtleidimoSkaiciuokle } from './atleidimas.tsx';
import { NetesybuSkaiciuokle } from './netesybos.tsx';
import { IslaikymoSkaiciuokle } from './islaikymas.tsx';
import { MokescioSkaiciuokle } from './mokestis.tsx';
import { Ikona } from './ikonos.tsx';
import { KitaPuse } from './atsakas.tsx';
import { LangelioKortele } from './langelis.tsx';
import { ArNutikoIrTai } from './susije.tsx';
import { vizitai } from '../variklis/langelis.ts';
import { UzKita } from './uz.tsx';
import { NeraEkrano } from './programa.tsx';

const KADA: [Kada, string][] = [['dabar', 'Dabar pat'], ['siandien', 'Šiandien'], ['savaite', 'Šią savaitę'], ['veliau', 'Vėliau']];

const perjunk = (b: Byla, raktas: string) => keiskByla(b.id, (x) => ({
  atlikta: x.atlikta.includes(raktas) ? x.atlikta.filter((r) => r !== raktas) : [...x.atlikta, raktas],
}));

/** Klausimai redaguoja juodraštį, o tos pačios rūšies bylų gali būti kelios, todėl nurodome, kuri. */
const redaguok = (b: Byla) => keisk((x) => ({ juodrasciai: { ...x.juodrasciai, [b.situacija]: { atsakymai: b.atsakymai, byla: b.id, uz: b.uz } } }));

/** Kiti puslapio skyriai pasiekiami slenkant, nes adreso `#` jau naudoja maršrutai. */
const slink = (id: string) => (e: Event) => {
  e.preventDefault();
  const el = document.getElementById(id);
  el?.querySelector('details')?.setAttribute('open', '');
  el?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  el?.focus({ preventScroll: true });
};

function ivykiai(b: Byla, p: Planas): IcsIvykis[] {
  const pastaba = (t: PlanoTerminas) => (t.gincytina ? '\nAbejotina data: skaičiuojant nuo ankstesnės dienos, terminas jau praėjo. Nelauk ir pateik šiandien.' : '') + (busenaDabar(t.teiginys, siandien()) === 'patikrinta' ? '' : `\nDėmesio: data preliminari, pasitikrink ${t.teiginys.teisininkas_siandien ? 'su teisininku šiandien' : 'įstaigoje'}.`);
  return [
    ...p.terminai.filter((t) => t.tipas === 'data' && !b.atlikta.includes(`t:${t.aprasas.id}`)).map((t) => ({
      uid: `${b.id}-${t.aprasas.id}`, data: t.rezultatas!.data, pavadinimas: `${t.aprasas.kito ? 'Pasitikrink' : 'Paskutinė diena'}: ${t.aprasas.pavadinimas}`,
      aprasymas: `${t.rezultatas!.anksciau ? `Tikroji paskutinė diena yra ${dataZodziais(t.rezultatas!.pradine)}, bet tada įstaigos nedirba. ` : ''}${t.teiginys.teiginys}${pastaba(t)}${t.teiginys.nuoroda ? `\n${t.teiginys.nuoroda}` : ''}`, priminti: t.aprasas.kito ? [0] : [7, 1, 0],
    })),
    ...b.priminimai.filter((x) => !b.atlikta.includes(`p:${x.id}`)).map((x) => ({ uid: `${b.id}-${x.id}`, data: x.data, pavadinimas: x.tekstas, aprasymas: p.situacija.pavadinimas, priminti: [0] })),
  ].filter((i) => i.data >= siandien());
}
const iKalendoriu = (i: IcsIvykis[], vardas: string) =>
  atsisiusk(new Blob([icsKalendorius(i)], { type: 'text/calendar;charset=utf-8' }), `${vardas}.ics`);

/** Kuri skaičiuoklė tinka šiai bylai. */
/** Diena, kurią turėjo atsiskaityti, jei netesybos šiam žmogui gali priklausyti. */
const netesybuDiena = (b: Byla): string | undefined => {
  const a = b.atsakymai;
  if (b.situacija === 'nesumokejo') return a.padetis === 'isejau' ? a.diena ?? '' : undefined;
  if (b.situacija !== 'atleido' || !(a.kaip === 'pats' ? a.pasirasei === 'susitarima' : a.tikslas === 'sutinku')) return undefined;
  const diena = (a.kaip === 'pats' ? a.paskutine_s : a.paskutine) ?? '';
  // Kol darbas nesibaigė, vėluoti dar nėra ko.
  return arData(diena) && diena >= siandien() ? undefined : diena;
};
const skaiciuokles = (b: Byla) => ({ atleidimas: b.situacija === 'atleido' && !!atleidimoDuomenys(b.atsakymai), netesybos: netesybuDiena(b) !== undefined, islaikymas: b.situacija === 'islaikymas' && b.atsakymai.antstolis === 'taip', mokestis: b.situacija === 'skola' || b.situacija === 'depozitas' });
const SKAICIUOKLES = {
  atleidimas: { id: 'skaiciuokle', skyrius: 'Įspėjimas ir išeitinė', nuoroda: 'Mes jau suskaičiavome: žiūrėk rezultatą' },
  netesybos: { id: 'netesybos', skyrius: 'Kiek priklauso už vėlavimą', nuoroda: 'Suskaičiuok, kiek priklauso' },
  islaikymas: { id: 'islaikymas-sk', skyrius: 'Kiek gali mokėti „Sodra“', nuoroda: 'Suskaičiuok, kiek gali mokėti „Sodra“' },
  mokestis: { id: 'mokestis', skyrius: 'Kiek kainuoja teismo įsakymas', nuoroda: 'Suskaičiuok teismo mokestį' },
};

/** Suskleista plano dalis: išsigandęs žmogus pirma mato tik tai, ką daryti dabar. Spausdinant atsiveria. */
const Skyrius = ({ id, pavadinimas, kiek, atvertas, klase, children }: { id: string; pavadinimas: string; kiek?: number | string; atvertas?: boolean; klase?: string; children: ComponentChildren }) => (
  <section id={id} tabIndex={-1} class={`skyrius ${klase ?? ''}`} aria-labelledby={`${id}-h`}>
    <details data-spaudai open={atvertas}>
      <summary><h2 id={`${id}-h`}>{pavadinimas}{kiek !== undefined && <span class="kiek"> ({kiek})</span>}</h2></summary>
      <div class="skyriaus-kunas">{children}</div>
    </details>
  </section>
);

const PRADEK = ['', 'Pradėk nuo šito', 'Pradėk nuo šių dviejų', 'Pradėk nuo šių trijų'];

export function PlanoEkranas({ bylosId, atsakas = false }: { bylosId: string; atsakas?: boolean }) {
  const b = useBusena().bylos.find((x) => x.id === bylosId);
  const p = b && bylosPlanas(b);
  const visiDarbai = p ? KADA_EILE.flatMap((k) => p.veiksmai[k]) : [];
  const atliktaPries = visiDarbai.filter((v) => b!.atlikta.includes(v.id)).length;
  // Pažymėjus vieną iš trijų, sąrašas nešokinėja: kiti trys pasirodo tik tada, kai šie padaryti.
  const planoRaktas = visiDarbai.map((v) => v.id).join();
  const [ratas, setRatas] = useState(0);
  const [suSaltiniais, setSuSaltiniais] = useState(false);
  const pirmi = useMemo(() => {
    return p ? pirmiDarbai(p, b!.atlikta) : [];
  }, [planoRaktas, ratas]);
  if (!b) return <NeraEkrano />;
  if (!p) return (
    <div class="siauras">
      <Antraste pavadinimas="Planas pasikeitė">Šį planą reikia sudaryti iš naujo</Antraste>
      <p>Atnaujinome klausimus, todėl seni atsakymai nebetinka.</p>
      <a class="mygtukas" href={`#/s/${b.situacija}/${eik(situacija(b.situacija)!, b.atsakymai).kelias.length}/${b.id}`} onClick={() => redaguok(b)}>Atsakyti iš naujo</a>
    </div>
  );
  const s = p.situacija;
  const visi = ivykiai(b, p);
  const artimiausias = artimiausiasTerminas(p, b);
  const seniausias = p.teiginiai.filter((t) => arSenas(t, siandien())).map((t) => t.data).sort()[0];
  const tikrinta = p.teiginiai.map((t) => t.data).sort()[0];
  const yra = skaiciuokles(b);
  const platus = matchMedia('(min-width: 62rem)').matches;
  const pradek = pirmi.flatMap((id) => visiDarbai.find((v) => v.id === id) ?? []);
  const like = visiDarbai.length - pradek.length;
  // Įspėjimas dėl nepatvirtintos taisyklės neturi likti tik suskleistame skyriuje.
  const zymetas = (v: PlanoVeiksmas) => v.teiginiai?.find((id) => duomenys.teiginiai[id]?.teisininkas_siandien);
  const paslepta = pradek.some(zymetas) ? undefined : [...p.veiksmai.dabar, ...p.veiksmai.siandien].map(zymetas).find(Boolean);
  const klausimu = eik(s, b.atsakymai).kelias.length;
  const baigti = pradek.every((v) => b.atlikta.includes(v.id));
  const surinkta = p.irodymai.filter((x) => b.atlikta.includes(`i:${x.id}`)).length;
  const dgk = [...p.dokumentai, ...p.ankstesni].some((x) => x.id === 'dgk-prasymas');
  const langeliai = vizitai(p, duomenys.langelis, duomenys.institucijos);
  return (
    <article class={`planas ${suSaltiniais ? 'spausdinti-saltinius' : ''}`}>
      <p class="kelrodis">
        <a href={`#/s/${s.id}/${klausimu - 1}/${b.id}`} onClick={() => redaguok(b)}><Ikona v="atgal" />Keisti atsakymus</a>
      </p>
      <header class="skydas">
        <p class="tema">{s.pavadinimas}{b.uz?.vardas?.trim() && `. Kam: ${b.uz.vardas.trim()}`}</p>
        <Antraste pavadinimas={p.antraste}>{p.antraste}</Antraste>
        <p>{p.santrauka}</p>
        {artimiausias && (
          <a class="artimiausias" href={`#/byla/${b.id}`} onClick={slink('terminai')}>
            <span>{artimiausias.aprasas.pavadinimas}</span>
            <strong>{artimiausias.rezultatas!.data < siandien() ? 'Buvo iki' : 'Iki'} {dataEkranui(artimiausias.rezultatas!.data)}</strong>
            <span>{likoZodziais(terminoBukle(artimiausias.rezultatas!.data, siandien()).liko)}{artimiausias.gincytina ? '. Abejotina data, pateik šiandien' : artimiausias.teiginys.teisininkas_siandien ? '. Pasitikslink su teisininku šiandien' : busenaDabar(artimiausias.teiginys, siandien()) !== 'patikrinta' && '. Preliminari data, pasitikrink'}</span>
            {[0, 1].includes(terminoBukle(artimiausias.rezultatas!.data, siandien()).liko) && <span class="suspek"><b>Internetu iki 24.00.</b> Jei neši pats, iki įstaigos darbo pabaigos.</span>}
          </a>
        )}
      </header>
      {seniausias && <p class="senas">Šio plano faktus tikrinome {dataZodziais(seniausias)} Nuo tada taisyklės galėjo pasikeisti. Prieš rimtą žingsnį pasitikrink šaltinyje.</p>}
      {p.pavojus && <p class="pavojus"><Ikona v="ispejimas" /><span>{p.pavojus} <a href="tel:112"><strong>Skambinti 112</strong></a></span></p>}

      {b.perkelta?.pastaba && <p class="patikrink">{b.perkelta.pastaba}</p>}
      <div class="plano-tinklelis">
        <div>
          <section class="pradek" aria-labelledby="m-h">
            <h2 id="m-h" tabIndex={-1}>{PRADEK[pradek.length]}</h2>
            <ul class="darbai">{pradek.map((x) => <VeiksmoEilute key={x.id} v={x} b={b} p={p} trumpai />)}</ul>
            {paslepta && <TeisininkasSiandien ids={[paslepta]} kodel="Vienos šio plano taisyklės dviem šaltiniais patvirtinti nepavyko." />}
            {baigti && atliktaPries < visiDarbai.length && <button type="button" class="mygtukas" onClick={() => { setRatas(ratas + 1); document.getElementById('m-h')?.focus(); }}>Padaryta! Rodyti kitus darbus</button>}
          </section>
          <KitaPuse key={p.padetis.zingsniai.length} b={b} p={p} atverta={atsakas && p.padetis.eiga !== undefined} />
          <Skyrius id="irodymai" klase="irodymai" pavadinimas="Išsaugok šiandien, kol nedingo" kiek={surinkta ? `${surinkta} iš ${p.irodymai.length}` : p.irodymai.length}>
            <p>Vėliau šie įrodymai gali dingti. Nuotraukas nusiųsk sau el. paštu, kad liktų ir dingus telefonui.</p>
            <ul class="darbai">{p.irodymai.map((x) => (
              <li key={x.id} class={b.atlikta.includes(`i:${x.id}`) ? 'atlikta' : undefined}>
                <label><input type="checkbox" checked={b.atlikta.includes(`i:${x.id}`)} onChange={() => perjunk(b, `i:${x.id}`)} /><span>{x.tekstas}</span></label>
                {x.kodel && <p class="veiksmo-kunas kaip smulku">{x.kodel}</p>}
              </li>
            ))}</ul>
          </Skyrius>
          {like > 0 && (
            <Skyrius id="darbai" klase="marsrutas" pavadinimas="Kiti darbai" kiek={like}>
              {KADA.map(([kada, vardas]) => {
                const v = p.veiksmai[kada].filter((x) => !pirmi.includes(x.id));
                return v.length > 0 && <section key={kada} class={`stotele ${kada}`}><h3>{vardas}</h3><ul class="darbai">{v.map((x) => <VeiksmoEilute key={x.id} v={x} b={b} p={p} />)}</ul></section>;
              })}
            </Skyrius>
          )}
        </div>

        <Skyrius id="terminai" klase="terminai" pavadinimas="Terminai ir kalendorius" {...(p.terminai.length ? { kiek: p.terminai.length } : {})} atvertas={platus}>
          {!p.terminai.length && <p>Tikslios datos suskaičiuoti negalime. Neatidėliok, o jei plane parašyta, per kiek laiko ką padaryti, laikykis to.</p>}
          <ul>{p.terminai.map((t) => <TerminoKortele key={t.aprasas.id} t={t} b={b} />)}</ul>
          <Priminimai b={b} />
          {visi.length > 0 && (
            <>
              <button type="button" class="mygtukas" onClick={() => iKalendoriu(visi, `terminai-${s.id}`)}><Ikona v="kalendorius" />Įdėti į kalendorių</button>
              <p class="smulku tik-ekranui">Atsisiųs .ics failą. Atidaryk jį ir telefono ar kompiuterio kalendorius primins prieš savaitę, dieną prieš ir tą pačią dieną.</p>
            </>
          )}
        </Skyrius>
      </div>

      <ArNutikoIrTai b={b} p={p} />
      <div class="kiti-skyriai">
        {langeliai.length > 0 && <Skyrius id="langelis" pavadinimas="Einu į įstaigą" {...(Object.values(b.langelis ?? {}).some((x) => Object.values(x).some((y) => y.trim())) ? { kiek: 'yra užrašų' } : {})}><LangelioKortele b={b} p={p} vizitai={langeliai} /></Skyrius>}
        {yra.atleidimas && <Skyrius id="skaiciuokle" pavadinimas={SKAICIUOKLES.atleidimas.skyrius}><AtleidimoSkaiciuokle atsakymai={b.atsakymai} /></Skyrius>}
        {yra.islaikymas && <Skyrius id="islaikymas-sk" pavadinimas={SKAICIUOKLES.islaikymas.skyrius}><IslaikymoSkaiciuokle /></Skyrius>}
        {yra.mokestis && Object.values(p.veiksmai).flat().some((v) => v.skaiciuokle === 'mokestis') && <Skyrius id="mokestis" pavadinimas={SKAICIUOKLES.mokestis.skyrius}><MokescioSkaiciuokle /></Skyrius>}
        {yra.netesybos && <Skyrius id="netesybos" pavadinimas={SKAICIUOKLES.netesybos.skyrius}><NetesybuSkaiciuokle diena={netesybuDiena(b)} {...(dgk ? { dokumentas: `#/byla/${b.id}/dok/dgk-prasymas` } : {})}
          irasyk={(r) => keiskByla(b.id, (x) => ({ dokumentai: { ...x.dokumentai, 'dgk-prasymas': { ...x.dokumentai['dgk-prasymas'], ...r } } }))} /></Skyrius>}

        <Skyrius id="dokumentai" pavadinimas="Dokumentai" kiek={p.dokumentai.length + p.ankstesni.length} atvertas={p.padetis.zingsniai.length > 0}>
          <DokumentuSarasas b={b} dokumentai={p.dokumentai} />
          {p.ankstesni.length > 0 && <><h3>Ankstesni raštai</h3><DokumentuSarasas b={b} dokumentai={p.ankstesni} /></>}
        </Skyrius>

        <Skyrius id="telefonu" pavadinimas="Ką pasakyti telefonu" kiek={p.telefonai.length}>
          {p.telefonai.map((t) => {
            const i = duomenys.institucijos[t.kam]!;
            return (
              <div key={t.id} class="scenarijus">
                <h3>{t.tikslas}</h3>
                <InstitucijaKortele i={i} />
                <h4>Sakyk taip</h4>
                {t.sakyk.map((x) => <blockquote key={x}>{x}</blockquote>)}
                <h4>Paklausk</h4>
                <ul>{t.klausk.map((x) => <li key={x}>{x}</li>)}</ul>
                <p><strong>Užsirašyk:</strong> {t.uzsirasyk.map((x) => x[0]!.toLowerCase() + x.slice(1)).join(', ')}.</p>
              </div>
            );
          })}
        </Skyrius>

        <Skyrius id="klaidos" pavadinimas="Dažnos klaidos" kiek={p.klaidos.length}>
          <ul class="klaidos">{p.klaidos.map((k) => <li key={k.tekstas}><p>{k.tekstas}</p><Saltiniai ids={k.teiginiai} tekstas={k.tekstas} /></li>)}</ul>
        </Skyrius>

        <Skyrius id="teisininkas" pavadinimas="Kada reikia teisininko">
          <ul class="taskai">{p.teisininkas.map((k) => <li key={k.tekstas}>{k.tekstas}<Saltiniai ids={k.teiginiai} tekstas={k.tekstas} /></li>)}</ul>
          <a class="mygtukas antrinis" href="#/pagalba"><Ikona v="svarstykles" />Kaip gauti nemokamą teisinę pagalbą</a>
        </Skyrius>

        <Skyrius id="ka-atsakei" klase="tavo-atsakymai" pavadinimas="Ką atsakei" kiek={klausimu}>
          <ol>{atsakymaiZodziais(s, b.atsakymai).map(([klausimas, atsakymas], n) => (
            <li key={klausimas}>{klausimas} <strong>{atsakymas}</strong> <a class="tik-ekranui" href={`#/s/${s.id}/${n}/${b.id}`} onClick={() => redaguok(b)}>Keisti<span class="sr"> atsakymą: {klausimas}</span></a></li>
          ))}</ol>
        </Skyrius>

        <Skyrius id="saltiniai" pavadinimas="Šaltiniai" kiek={p.teiginiai.length} klase="visi-saltiniai">
          <label class="su-saltiniais"><input type="checkbox" checked={suSaltiniais} onChange={(e) => setSuSaltiniais(e.currentTarget.checked)} /><span>Spausdinti ir šaltinių sąrašą</span></label>
          <ul>{p.teiginiai.map((t) => <li key={t.id}><TeiginioTekstas t={t} /></li>)}</ul>
        </Skyrius>
      </div>

      {!suSaltiniais && <p class="tik-spaudai">Šaltiniai: programoje.</p>}
      <div class="plano-galas">
        <p class="smulku tikrinta">{tikrinta && `Šio plano taisykles tikrinome ${dataZodziais(tikrinta)} `}Tai ne teisininko konsultacija.</p>
        <div class="mygtukai">
          <button type="button" class="mygtukas antrinis" onClick={() => print()}><Ikona v="spausdinti" />Spausdinti visą planą</button>
          <a class="mygtukas antrinis" href={`#/byla/${b.id}/lapas`}><Ikona v="spausdinti" />Vienas lapas didelėmis raidėmis</a>
        </div>
        <UzKita mirtis={s.id === 'mirtis'} uz={b.uz} keisti={(uz) => keiskByla(b.id, () => ({ uz }))} />
      </div>
    </article>
  );
}

const DokumentuSarasas = ({ b, dokumentai }: { b: Byla; dokumentai: Dokumentas[] }) => (
  <ul class="korteles">{dokumentai.map((d) => (
    <li key={d.id}>
      <a href={`#/byla/${b.id}/dok/${d.id}`}>
        <Ikona v="dokumentas" />
        <span><strong>{d.pavadinimas}</strong><small>{d.paaiskinimas}</small>{b.dokumentai[d.id] && <small><strong>Pradėtas pildyti</strong></small>}</span>
        <Ikona v="rodykle" />
      </a>
    </li>
  ))}</ul>
);

function VeiksmoEilute({ v, b, p, trumpai }: { v: PlanoVeiksmas; b: Byla; p: Planas; trumpai?: boolean }) {
  const atlikta = b.atlikta.includes(v.id);
  const dok = [...p.dokumentai, ...p.ankstesni].find((d) => d.id === v.dokumentas);
  const i = v.kur ? duomenys.institucijos[v.kur] : undefined;
  return (
    <li class={atlikta ? 'atlikta' : undefined}>
      <label><input type="checkbox" checked={atlikta} onChange={() => perjunk(b, v.id)} /><span>{v.tekstas}</span></label>
      <div class="veiksmo-kunas">
        {v.pastaba && <p class="veiksmo-terminas">{v.pastaba}</p>}
        {i && <KontaktasSpaudai i={i} vardas />}
        {v.kaip && (v.kaip.length > 1 ? (trumpai ? <details data-spaudai class="kaip-daryti"><summary>Kaip tai padaryti</summary><ol>{v.kaip.map((x) => <li key={x}>{x}</li>)}</ol></details> : <ol>{v.kaip.map((x) => <li key={x}>{x}</li>)}</ol>) : <p class="kaip">{v.kaip[0]}</p>)}
        {v.skaiciuokle && skaiciuokles(b)[v.skaiciuokle] && <p class="kaip"><a href={`#/byla/${b.id}`} onClick={slink(SKAICIUOKLES[v.skaiciuokle].id)}>{SKAICIUOKLES[v.skaiciuokle].nuoroda}</a></p>}
        {(dok || v.telefonas) && (
          <div class="mygtukai">
            {dok && <a class="mygtukas" href={`#/byla/${b.id}/dok/${dok.id}`}><Ikona v="dokumentas" />Paruošti: {dok.pavadinimas}</a>}
            {v.telefonas && <a class="mygtukas" href={telHref(v.telefonas)}><Ikona v="ragelis" />Skambinti {v.telefonas}</a>}
          </div>
        )}
        <TeisininkasSiandien ids={v.teiginiai} />
        <Saltiniai ids={v.teiginiai} i={i} tekstas={[v.tekstas, ...(v.kaip ?? [])].join(' ')} />
      </div>
    </li>
  );
}

function TerminoKortele({ t, b }: { t: PlanoTerminas; b: Byla }) {
  const { aprasas, teiginys } = t;
  if (t.tipas !== 'data') return (
    <li class="terminas be-datos">
      <h3>{aprasas.pavadinimas}</h3>
      {t.tipas === 'nepatikrinta'
        ? <p><strong>Tikslaus termino nepatikrinome.</strong> Veik kuo greičiau ir pasiteirauk įstaigoje, iki kada dar spėji.</p>
        : <p><strong>Terminas: {trukmeZodziais(teiginys.terminas!)}.</strong> Datos nenurodei, todėl paskutinės dienos nesuskaičiavome. Pasitikslink datą ir pakeisk atsakymą.</p>}
      <Saltiniai ids={[teiginys.id]} />
    </li>
  );
  const r = t.rezultatas!;
  const { bukle, liko } = terminoBukle(r.data, siandien());
  const raktas = `t:${aprasas.id}`;
  const atlikta = b.atlikta.includes(raktas);
  return (
    <li class={`terminas ${atlikta || aprasas.kito ? 'padarytas' : bukle}`}>
      <h3>{aprasas.pavadinimas}</h3>
      <p class="data"><time dateTime={r.data}>{dataEkranui(r.data)}</time> <span>{dienosPavadinimas(r.data)}</span></p>
      <p class="liko">{atlikta ? 'Padaryta' : aprasas.kito && liko === 0 ? 'Tai šiandien' : likoZodziais(liko)}</p>
      {(aprasas.paaiskinimas || aprasas.kito) && <p class="smulku">{aprasas.paaiskinimas ?? 'Tai terminas kitai pusei. Tau reikia tik pasitikrinti.'}</p>}
      {t.gincytina && <p class="smulku"><strong>Abejotina data.</strong> Kita pusė gali skaičiuoti nuo ankstesnės dienos ir sakyti, kad pavėlavai. Dėl to dokumente įrašėme prašymą atnaujinti terminą. Nelauk ir pateik šiandien.</p>}
      {busenaDabar(teiginys, siandien()) === 'is_istraukos' && <p class="smulku"><strong>Preliminari data.</strong> Pasitikrink įstaigoje ir nelauk paskutinės dienos.</p>}
      <TeisininkasSiandien ids={[teiginys.id]} />
      {r.anksciau && <p class="smulku">Tikroji paskutinė diena yra {dataEkranui(r.pradine)}, {dienosPavadinimas(r.pradine)}. Tada įstaigos nedirba, todėl spėk anksčiau.</p>}
      {r.perkelta && <p class="smulku">Terminas baigtųsi {dataEkranui(r.pradine)} ({r.priezastis}), todėl nukėlėme į kitą darbo dieną.</p>}
      {bukle === 'praejo' && !atlikta && <p>{aprasas.praleidus}</p>}
      <p class="smulku">Skaičiuota: {trukmeZodziais(teiginys.terminas!)} nuo {dataEkranui(t.nuo!)}</p>
      <label class="padaryta"><input type="checkbox" checked={atlikta} onChange={() => perjunk(b, raktas)} /><span>Padaryta</span></label>
      <Saltiniai ids={[teiginys.id]} />
    </li>
  );
}

function Priminimai({ b }: { b: Byla }) {
  const [data, setData] = useState('');
  const [tekstas, setTekstas] = useState('');
  const [klaida, setKlaida] = useState('');
  return (
    <div class="savi">
      {b.priminimai.length > 0 && <ul>{[...b.priminimai].sort((x, y) => x.data.localeCompare(y.data)).map((x) => (
        <li key={x.id} class={b.atlikta.includes(`p:${x.id}`) ? 'atlikta' : undefined}>
          <label><input type="checkbox" checked={b.atlikta.includes(`p:${x.id}`)} onChange={() => perjunk(b, `p:${x.id}`)} /><span><strong>{dataEkranui(x.data)}</strong> {x.tekstas}</span></label>
          <button type="button" class="mygtukas antrinis" aria-label={`Ištrinti priminimą „${x.tekstas}“`} onClick={() => keiskByla(b.id, (y) => ({ priminimai: y.priminimai.filter((z) => z.id !== x.id) }))}><Ikona v="siuksles" /></button>
        </li>
      ))}</ul>}
      <details>
        <summary>Pridėti savo priminimą</summary>
        <form noValidate onSubmit={(e) => {
          e.preventDefault();
          if (!tekstas.trim()) return setKlaida('Įrašyk, ką priminti.');
          if (!arData(data)) return setKlaida('Pasirink dieną.');
          if (data < siandien()) return setKlaida('Ši diena jau praėjo. Pasirink vėlesnę.');
          keiskByla(b.id, (y) => ({ priminimai: [...y.priminimai, { id: String(Date.now()), data, tekstas: tekstas.trim() }] }));
          setData(''); setTekstas(''); setKlaida('');
        }}>
          <label for="pr-t">Ką priminti</label>
          <input id="pr-t" value={tekstas} placeholder="pvz., patikrinti, ar atsakė" onInput={(e) => setTekstas(e.currentTarget.value)} />
          <label for="pr-d">Kurią dieną</label>
          <input id="pr-d" type="date" value={data} onInput={(e) => setData(e.currentTarget.value)} />
          <p class="klaida" role="alert">{klaida}</p>
          <button type="submit" class="mygtukas antrinis">Pridėti</button>
        </form>
      </details>
    </div>
  );
}
