import duomenys from 'virtual:duomenys';
import { Antraste, InstitucijaKortele, Saltiniai } from './bendra.tsx';

export const Pagalba = () => (
  <div class="siauras">
    <Antraste pavadinimas="Teisininkas">Kada reikia teisininko ir kaip jį gauti nemokamai</Antraste>
    <p>Daug ką gali padaryti be pagalbos. Bet kai kada teisininkas būtinas:</p>
    <ul class="taskai">
      <li>gavai teismo dokumentą arba nori kreiptis į teismą;</li>
      <li>ginčas dėl vaikų, būsto ar didelės sumos;</li>
      <li>tave įtaria nusikaltimu arba kviečia į apklausą;</li>
      <li>kažkas nukentėjo arba žuvo;</li>
      <li>praleidai terminą arba nesupranti, ką pasirašei.</li>
    </ul>

    <h2>1. Nemokama konsultacija savivaldybėje</h2>
    <p>Ją gali gauti kiekvienas teisėtai Lietuvoje gyvenantis žmogus. Pajamos nesvarbios.</p>
    <ol>
      <li>Paskambink į savivaldybę, kurioje deklaravai gyvenamąją vietą. Jei nedeklaravai, į tą, kurioje gyveni. Paprašyk „pirminės teisinės pagalbos“.</li>
      <li>Susitark dėl laiko. Konsultacija trunka iki valandos, tuo pačiu klausimu paprastai tik vieną kartą.</li>
      <li>Atsinešk dokumentus ir iš anksto surašytus klausimus.</li>
    </ol>
    <Saltiniai ids={['bendra-tp-pirmine-kas', 'bendra-tp-pirmine-kur', 'bendra-tp-pirmine-trukme', 'bendra-tp-pirmine-terminas']} />

    <h2>2. Nemokamas arba pigesnis advokatas</h2>
    <p>Jį skiria valstybė, jei pajamos mažos ir turto nedaug. 2026 metais vieno žmogaus metinės pajamos turi būti ne didesnės kaip 8 854 Eur. Jei turi išlaikytinių, riba didesnė. Nuo 2027 metų riba turėtų keistis, todėl pasitikslink.</p>
    <p>Kai kuriems žmonėms pajamos netikrinamos. Net jei uždirbi daugiau, verta paklausti.</p>
    <ol>
      <li>Prašymą pateik internetu per teisis.lt, paštu arba tarnybos skyriuje.</li>
      <li>Jei nežinai, kaip užpildyti, padės savivaldybės teisininkas.</li>
      <li>Kol lauki sprendimo, tavo terminai gali bėgti toliau. Pranešk tarnybai, jei jie artėja.</li>
    </ol>
    <Saltiniai ids={['bendra-tp-antrine-kas', 'bendra-tp-antrine-pajamos', 'bendra-tp-antrine-turtas', 'bendra-tp-antrine-kaip', 'bendra-tp-antrine-sprendimas']} />
    <InstitucijaKortele i={duomenys.institucijos['teisine-pagalba']!} />

    <h2>Ką pasakyti telefonu</h2>
    <blockquote>Laba diena. Man reikia nemokamos teisinės konsultacijos. Klausimas dėl (pasakyk trumpai: darbo, skolos, nuomos). Kada galiu ateiti?</blockquote>
    <blockquote>Turiu terminą iki (pasakyk datą). Ar galite priimti anksčiau?</blockquote>

    <h2>Kada skambinti 112</h2>
    <p>Kai pavojus gresia gyvybei, sveikatai, saugumui ar turtui ir pagalbos reikia tuoj pat. Pirma skambink, o dokumentus tvarkyk paskui.</p>
    <Saltiniai ids={['bendra-112-kada', 'bendra-112-pavyzdziai', 'bendra-112-kaip', 'bendra-112-negali-kalbeti']} />
    <a class="mygtukas pavojingas" href="tel:112">Skambinti 112</a>
  </div>
);
