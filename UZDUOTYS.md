# Užduotys

Rašo projekto vadovas. Code skaito po kiekvieno darbo: imk viršutinę neatliktą. Kai baigi, savo EIGA.md parašyk užduoties numerį; būseną čia keičiu aš, kai patikrinu.
Teisiniai duomenys su šaltiniais: aplankas `DUOMENYS/`. Jei DUOMENYS prieštarauja `duomenys/teiginiai`, viršesnis tas, kurio šaltinis naujesnis ir tiesiogiai perskaitytas; neaiškumą įrašyk į SPRENDIMAI.md.

Būsenos: `nauja`, `tikrinama`, `atlikta (patikrinta)`, `grąžinta`.

## 5 ratas, 16:56, šaka 8bc4e6d: PASKUTINĖ VALANDA (imk iš čia)

890 vienetų ir 143 naršyklės testai praeina. Mano patikra: 98 472 pirmo žingsnio ir 7 197 antro žingsnio planai, nė vieno tuščio, nė vieno neužpildyto lauko dokumentuose. Pradžios ekranas labai geras.

**Tvarka iki 17:35:** U54 → U55 → U49 → U52 → U51. **Po 17:35 nieko naujo:** tik klaidos, testai, EIGA.md ir README. Paskutinė įkelta versija turi praeiti visus testus.

### U54. Smurtas prieš kitą žmogų atveria mirties planą (IMK PIRMĄ)
- **Kodėl:** „Tėtis girtas daužo mamą“ atveria **„Mirė artimas žmogus“**. „Prisigersiu tablečių“, „geriau aš dingčiau“ neatpažįstama. „Miręs šuo“ irgi atveria žmogaus mirtį. „Nuolat verkiu“, „esu labai vienas“, „labai bijau ateities“ negauna švelniosios kortelės („esu vienas“ siunčia į Užimtumo tarnybą).
- **Ką padaryti:** (1) šeimos žodis (mama, tėtis, brolis…) be mirties žodžio (mirė, numirė, mirtis, laidotuvės) mirties situacijos niekada nerodo; (2) smurto veiksmažodis + bet kuris šeimos žmogus kaip objektas (daužo mamą, muša brolį, smaugia seserį) → krizės kortelė; (3) prisigersiu, prigersiu, išgersiu + tabletės, vaistai → krizė; dingčiau, manęs nebebūtų → krizė; (4) gyvūnas + mirė → ne mirties planas; (5) verkiu, vienas, bijau ateities → švelnioji.
- **Papildyta 17:10 (34435bf):** po ankstesnio pataisymo „patėvis muša brolį“, „vyras spardo vaiką“, „išgėriau daug vaistų“ jau veikia. **Dar neveikia:** „tėtis girtas daužo mamą“ (vis dar mirties planas), „vaikinas trenkė mano draugei“, „prisigersiu tablečių“, „geriau aš dingčiau“, „manęs niekam nereikia“, „noriu nusinuodyti“, „norėčiau nebegyventi“, „persipjoviau venas“, „miręs šuo“, „nuolat verkiu“, „esu labai vienas“, „labai bijau ateities“, „gedžiu mamos“. Pavienių frazių gaudymas neužtenka: rink pagal **šaknis** su visomis galūnėmis ir priešdėliais (daužo/daužė/sudaužė, trenkė, nusinuodyti, nusiskandinti, persipjauti, nebegyventi, nebūti), o ne pagal ištisą frazę. Suklydus geriau parodyti pagalbos kortelę be reikalo, nei nepataikyti. „Persipjoviau venas“, „išgėriau vaistų“ → 112 pirmas.
- **Kaip tikrinsiu:** 30 frazių su šeimos žodžiais. „Numirė mama“ turi likti mirties plane.
- **Svarba:** kritinė. **Būsena:** atlikta (patikrinta 17:31, bd95544: visos mano frazės, 1163 testai)

### U58. PASKUTINIS DARBAS: `paleisti/ka-daryti-kai.html` pasenęs
- **Kodėl:** patikrinau 17:31. Svetainė „noriu nusinuodyti“, „persipjoviau venas“ ir „vaikinas trenkė mano draugei“ atpažįsta, o atskiras failas rodo „Neatpažinome“: jis sukurtas 17:09, prieš pataisymus. Savininkas atsidarys būtent failą.
- **Ką padaryti:** `npm run vienas-failas` ir įkelti. Tą patį pakartoti po KIEKVIENO programos ar duomenų pakeitimo iki 17:45. Testas, kuris griūva, kai failas nesutampa su kodu (pavyzdžiui, faile įrašyta duomenų ir kodo kontrolinė suma).
- **Kaip tikrinsiu:** trys frazės iš `file://`; paskutinė įkelta versija = failas.
- **Svarba:** kritinė. **Būsena:** nauja (17:45: naujos „Code“ versijos po 17:22 nėra, šakoje failas tebėra senas. Išbandžiau savo kopijoje: `npm run vienas-failas` pataiso visas tris frazes, 0 klaidų.)

### U59. Darbo kodekso redakcija nuo 2027-01-01
- **Kodėl:** 1 mėnesio ir 3 mėnesių terminai (DK 220 str.) patikrinti pagal 2026 m. redakciją. Nuo 2027-01-01 galioja nauja. 17:39 bandžiau atsidaryti e-seimas.lrs.lt suvestinę redakciją, puslapis neatsidarė, todėl **nepatikrinta**, ar terminai nepasikeitė.
- **Ką padaryti:** sausio 1 d. ar vėliau sutikrinti DK 54, 57, 64, 65, 220 ir 231 str.; iki tol planuose, kurių terminas po Naujųjų, rodyti „pasitikrink“.
- **Kaip tikrinsiu:** teiginių `patikrinta` data vėlesnė nei 2027-01-01, nuoroda į naują redakciją.
- **Svarba:** aukšta. **Būsena:** nauja

### U60. Teisininko ir tikrų telefonų peržiūra
- **Kodėl:** nė vieno dokumento neskaitė teisininkas; niekas nebandyta tikrame telefone, „Safari“ ir su tikru ekrano skaitytuvu.
- **Ką padaryti:** paruošti vieno puslapio sąrašą teisininkui: 10 brangiausių klaidų ir 2 nepatvirtintos vietos; sąrašą telefono bandymui: 5 veiksmai.
- **Kaip tikrinsiu:** abu sąrašai repozicijoje, suprantami be paaiškinimo.
- **Svarba:** aukšta. **Būsena:** nauja

### U57. Paskutinės pavojaus frazės (iki 17:40, po to tik testai)
- **Kodėl:** „noriu nusinuodyti“, „persipjoviau venas“, „norėčiau nebegyventi“, „manęs niekam nereikia“, „vaikinas trenkė mano draugei“ vis dar „Neatpažinome“.
- **Ką padaryti:** šaknys: nusinuod-, persipjo-/persipjau-, nusiskand-, nebegyven-, „niekam nereik-“, „manęs nereikia“; trenk- + žmogus (draugė, draugas, mergina). „Persipjoviau“ → 112 pirmas. Kai paieška nieko neatpažįsta, po „Neatpažinome“ visada maža eilutė „Jei tau sunku ar pavojinga: 116 123 arba 112“ – taip apsaugosime ir frazes, kurių nenumatėme.
- **Kaip tikrinsiu:** 5 frazės ir bet kuri neatpažinta frazė rodo eilutę.
- **Svarba:** kritinė. **Būsena:** atlikta iš dalies (patikrinta 17:31, bd95544: visos 5 frazės atpažįstamos; liko maža pagalbos eilutė po „Neatpažinome“)

### U56. Nestabilus vedlio testas: data kartais neprieina iki kito klausimo
- **Kodėl:** `kelias.spec.ts:151` krito visame rinkinyje ir 1 kartą iš 20 kartojant: įrašius antrą datą ir paspaudus „Toliau“ liko tas pats klausimas. Du datos klausimai iš eilės naudoja tą patį lauką, todėl panašu, kad greitai įrašyta data dingsta persipiešiant ekraną. Jei taip, tai pajus ir greitas žmogus.
- **Priežastis rasta (17:25):** pakartojau be tavo testo: 1–3 kartai iš 60. `DatosKlausimas` pateikdamas skaito būseną `v`, o ji atsinaujina tik po persipiešimo, todėl labai greitai paspaudus „Toliau“ tikrinama tuščia data, o klaidos pranešimą iškart išvalo `useEffect`. Žmogui tai beveik nepasitaikys, bet testą griauna.
- **Ką padaryti:** pateikiant skaityti lauko reikšmę, o ne `v`. (Buvusi mintis:) rasti priežastį programoje (laukui savas `key` pagal klausimą, reikšmė iš lauko, ne iš pasenusios būsenos). Testo laukimo laiko nedidinti.
- **Kaip tikrinsiu:** `--repeat-each=40` – 0 kritimų.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 17:31, bd95544: data nedingo nė karto iš 60, anksčiau 1–3; naršyklės testai 151 iš 151)

### U55. Kad savininkas galėtų pats atsidaryti
- **Kodėl:** programa gera, bet savininkas jos nemato: reikia `npm install` ir komandų. Skelbti viešai nurodymo nėra, todėl reikia varianto be skelbimo.
- **Ką padaryti:** `npm run vienas-failas` → vienas `ka-daryti-kai.html` su visais tekstais, šriftu, PDF ir Word, atsidarantis dukart spustelėjus (`file://`), be tinklo. Kas `file://` neveikia (service worker) – tyliai praleidžiama. Failą įdėti į repo (`paleisti/ka-daryti-kai.html`), jei iki 5 MB. README pradžioje trys žingsniai paprasta kalba: atsisiųsk, dukart spustelėk, telefone atidaryk per „Failai“. Pasakyti, kad telefone „iPhone“ gali neveikti dalis funkcijų, jei to nepatikrinai.
- **Kaip tikrinsiu:** atidarau `file://` su išjungtu tinklu: paieška, planas, PDF, Word, kalendorius, išsaugojimas po perkrovimo.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 17:25, e0d9f8d: `file://` be tinklo – paieška, planas, PDF, Word, kalendorius, planai lieka po uždarymo; 3,4 MB, 0 klaidų, 0 užklausų į tinklą). **Po paskutinio pataisymo failą sukurk iš naujo.**

## 4 ratas, 16:11, šaka 1234dac: NAUJOS UŽDUOTYS (imk iš čia)

Puikus tempas: visos U20–U40 padarytos, 13 362 antro žingsnio planuose klaidingo „laikas praėjo“ neberadau. Vienetų testas `medziai > islaikymas` krito 1234dac versijoje, bet f6c9959 jau pataisytas. Taisyklė: **neįkelk versijos, kurioje krenta bent vienas testas.**

### U41. Išlaikymas ir skyrybos: be mediacijos teismas ieškinio nepriims
- **Kodėl:** programa duoda paruoštą ieškinį, o apie mediaciją tik „paklausk teisininko, ar privaloma“. Ji privaloma nuo 2020 m. Žmogus nuneš ieškinį ir gaus atsisakymą. Be to, ieškinyje prašoma mokėti tik „nuo kreipimosi į teismą“, nors galima prašyti skolos **iki 3 metų atgal** (CK 3.200 str.). Tai gali būti tūkstančiai eurų vaikui.
- **Ką padaryti** (DUOMENYS/07, 1–2 skyriai): (a) naujas žingsnis prieš ieškinį „Pateik prašymą dėl mediacijos“ su dokumentu tarnybai, 14 dienų laukimo data ir paaiškinimu, kad kitai pusei tylint pažymą vis tiek gausi; (b) klausimas „Ar jau turi mediacijos pažymą?“; (c) ieškinio prieduose pažyma; (d) klausimas „Nuo kada negauni?“ ir ieškinyje atskiras reikalavimas dėl įsiskolinimo, ne daugiau kaip 3 metai; (e) bijančiam: mediacijos nereikia, jei yra orderis, tyrimas ar pagalbos centro pažyma, ir kaip tą pažymą gauti; (f) antras kelias – teismo įsakymas išlaikymui, kai kitas tėvas gyvena Lietuvoje ir jo adresas ar darbovietė žinomi; (g) tas pats mediacijos žingsnis skyryboms, kai nesutariama.
- **Kaip tikrinsiu:** prašymas 2026-12-28; negauna nuo 2022-06-01, ieškinys 2027-02-01 → prašoma nuo 2024-02-01, ne anksčiau; smurto kelyje mediacijos žingsnio nėra.
- **Svarba:** kritinė. **Būsena:** atlikta (patikrinta 16:45, b6e93fd: mediacijos prašymas, pažyma prieduose, skola nuo 2024-01-11 prašant 2027-01-11, smurto kelias atskiras, skyrybos taip pat)

### U42. Paieška: likusios spragos
- **Kodėl:** „noriu užmigti ir neatsibusti“ pagalbos nerodo. „Sodra atsisakė mokėti išmoką“ siunčia į mokesčių inspekciją, „savivaldybė atsisakė kompensacijos“ pirmiausia siūlo skrydį. „Nebeturiu su kuo pasikalbėti“, „niekas manęs nesupranta“, „perdegiau darbe“ neatpažįstama.
- **Ką padaryti:** (a) neatsibusti, nepabusti, užmigti amžinai → krizės kortelė; (b) vienatvės ir pervargimo frazės → švelnioji kortelė; (c) „{įstaiga} atsisakė / nedavė / tyli“ (Sodra, savivaldybė, Užimtumo tarnyba, migracija) → tiesiai į skundo kelią su įstaigos pasirinkimu.
- **Kaip tikrinsiu:** 25 naujos frazės.
- **Svarba:** kritinė (a), kita aukšta. **Būsena:** atlikta (patikrinta 5 rate, 8bc4e6d; likutis U54)

### U43. Teismo įsakymo pareiškimas dėl skolos: trūksta privalomų duomenų
- **Kodėl:** nėra tavo asmens kodo, skolininko gimimo datos ar asmens kodo, darbovietės, patvirtinimo, kad nėra kliūčių (CPK 431 str. 2 d.), įrašo dėl vartojimo kredito ir priedų sąrašo. LAT 2026 m. apžvalgoje tai tarp dažnų atsisakymo priežasčių.
- **Ką padaryti:** pagal DUOMENYS/07, 3 skyrių. Skolininko duomenys neišsaugomi (kaip bauda → vairavo kitas). Pasakyti: skolos įrodymus išvardyk, bet nepridėk; pridėk mokesčio įrodymą. Mokesčio skaičiuoklė su „pasitikrink“. Klausimas „Ar skolininkas gyvena Lietuvoje ir žinai jo adresą arba darbovietę?“ – jei ne, siūlyti ieškinį ir teisininką.
- Tas pats trūksta ir **depozito** teismo įsakymo pareiškime (`depozitas/duomenys-teismui`): padaryk bendrą šabloną abiem.
- **Kaip tikrinsiu:** dokumente visi 8 punktai; 500 → 10 / 7,50 Eur, 2 000 → 15 / 11,25, 5 000 → 37,50 / 28,13.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 5 rate, 8bc4e6d: ir skola, ir depozitas)

### U53. Paieškos ir depozito likučiai (IMK PIRMĄ)
- **Kodėl:** (1) „Geriau būčiau miręs“ atveria **„Mirė artimas žmogus – laidojimo pašalpa“**. Tai blogiausia įmanoma klaida. „Nebenoriu nieko, tik išnykti“ neatpažįstama. (2) „Išnyko pinigai iš sąskaitos“ siūlo „Pamečiau dokumentus“, nors tai sukčiavimas, kur svarbi kiekviena minutė. (3) „Sodra atsisakė mokėti išmoką“ vis dar siunčia į mokesčių inspekciją, „savivaldybė atsisakė kompensacijos“ – į skrydžius, „savivaldybė neatsako į prašymą“ ir „negavau vaiko pinigų“ neatpažįstama. (4) „Noriu pasitraukti iš darbo“ nerodo atleidimo. (5) „Negaliu užmigti iš nerimo“ veda pas negalios agentūrą. (6) Depozito teismo įsakymo pareiškime trūksta tų pačių laukų, kurie jau pridėti skolai.
- **Ką padaryti:** (1) mirtis pirmuoju asmeniu ar tariamąja nuosaka (būčiau miręs, mirusi, kad numirčiau, išnykti) → krizės kortelė, niekada ne mirties situacija; (2) dingo, išnyko, nuskaitė, nurašė + pinigai, sąskaita → apgavo internete; (3) įstaiga + atsisakė, neskyrė, atmetė, neatsako, nepriklauso → vienas aiškus rezultatas „Įstaiga atsisakė arba tyli“, kuris veda tiesiai į skundą su įstaigos pasirinkimu (Sodra / kita); (6) bendras teismo įsakymo šablonas.
- **Kaip tikrinsiu:** 30 naujų frazių; depozito dokumente visi 8 DUOMENYS/07 punktai.
- **Svarba:** kritinė. **Būsena:** atlikta (patikrinta 5 rate, 8bc4e6d: „geriau būčiau miręs“ ir visos įstaigų frazės gerai, depozito pareiškimas pilnas; likutis U54)

### U44. Geltona „pasitikrink“ ten, kur nėra ko tikrinti
- **Kodėl:** žyma rodoma prie „Kur kreiptis: Skolininkas“, „Oro linija“, „Tavo bankas“, „Kitas vaiko tėvas ar mama“. Žmogus jau žino, kas jo skolininkas. Kai geltona visur, jos nebemato ten, kur tikrai svarbu.
- **Ką padaryti:** žymą rodyti tik prie terminų, sumų ir teisių teiginių bei prie įstaigos telefono ar adreso, jei jis nepatikrintas. Kitos pusės (darbdavys, pardavėjas, skolininkas, kaimynas, bankas, oro linija) niekada nežymėti.
- **Kaip tikrinsiu:** 24 planuose geltonų žymų pirmame ekrane sumažėja bent perpus; terminų žymos lieka.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 5 rate, 8bc4e6d: pagal EIGA.md 165 → 53, pats neskaičiavau; planuose prie kitos pusės žymos nebėra)

### U45. Pradžios ekranas: 18 situacijų vienu ilgu sąrašu
- **Kodėl:** pradžia telefone 3 370 px. „Žmogus negrąžina man skolos“ yra pačioje apačioje, šalia nesusijusių temų.
- **Ką padaryti:** po paieška grupės: „Skubu“ (apgavo internete, mirė artimasis, eismo įvykis), „Darbas“, „Pinigai ir pirkiniai“, „Namai“, „Šeima“, „Dokumentai ir baudos“. Kiekviena situacija vienoje eilutėje, paaiškinimas tik paieškoje arba didesniame ekrane. Ikonos nesikartoja (dabar „darbdavys nesumokėjo“ ir „negrąžina skolos“ turi tą pačią).
- **Kaip tikrinsiu:** 390 px pločio visos 18 telpa į ne daugiau 1 900 px; mygtukai bent 44 px aukščio; klaviatūra ir skaitytuvo antraštės veikia.
- **Svarba:** vidutinė. **Būsena:** atlikta (patikrinta 5 rate, 8bc4e6d: 1 879 px, 6 grupės, ikonos skirtingos, peržiūrėta akimis)

### U46. Pirmas atidarymas lėtame telefone
- **Kodėl:** visi tekstai ir 18 situacijų yra viename 1,25 MB faile (310 KB suspaustame). Mano bandyme su lėtu ryšiu ir silpnu procesoriumi (be suspaudimo) pirmas vaizdas atsirado per 2,5 s.
- **Ką padaryti:** pirmam ekranui krauti tik paieškos žodžius ir pavadinimus; situaciją ir jos teiginius – atidarius, o visas likusias tyliai parsiųsti po to, kad veiktų be interneto.
- **Kaip tikrinsiu:** pirmo ekrano JS ne daugiau 120 KB suspausto; be interneto atsidaro visos 18; naršyklės testai praeina.
- **Svarba:** vidutinė. **Būsena:** atlikta (patikrinta 5 rate, 8bc4e6d: pirmo ekrano JS 219 KB, suspaustas 75 KB; tas pats lėto telefono bandymas 2,5 s → 1,0 s; be interneto atsidaro visos 19)

### U47. Vedlio bandymas „kaip išsigandęs žmogus“: kelio ilgis
- **Kodėl:** pažadas – 2 minutės. Atleidimo kelyje 6 klausimai su datomis.
- **Ką padaryti:** išmatuoti testu: paspaudimų ir laukų skaičius iki plano kiekvienai situacijai; kur daugiau nei 5 klausimai, dalį perkelti į planą („Patikslink ir gausi tikslesnę datą“). Prie kiekvieno datos klausimo „nežinau“ (jau yra). Mygtukas „Atgal“ neturi trinti atsakymų.
- **Kaip tikrinsiu:** ne daugiau 5 klausimų iki plano, su 0 žinomų datų planas vis tiek naudingas; „atgal“ ir vėl pirmyn – atsakymai liko.
- **Svarba:** vidutinė. **Būsena:** atlikta iš dalies (patikrinta 5 rate, 8bc4e6d: „atgal“ atsakymų netrina; 4 situacijose yra kelių su 6 klausimais, priimtina)

### U48. Aštuoni „nepatikrinta“ teiginiai jau turi atsakymus
- **Kodėl:** `DUOMENYS/08-nepatikrintu-teiginiu-atsakymai.md`. Dabar žmogus skaito „neradome“, nors radome. Per šventes ypač svarbu, kad mirus namuose liudijimą rašo budintis gydytojas ir kad bankų paieška gali rūpintis notaras.
- **Ką padaryti:** pakeisti tekstus pagal lentelę, žyma „pasitikrink“. Kortelės ginčui pridėti preliminarią datą.
- **Kaip tikrinsiu:** pavyzdys su 2026-11-20; mirties planas gruodžio 26 d. mini budintį gydytoją.
- **Svarba:** aukšta. **Būsena:** atlikta iš dalies (EIGA: dalis teiginių su citatomis, likę pažymėti „pasitikrink“; toliau jau ne šiandien)

### U49. Nebaigti atsakymai dingsta iš akių
- **Kodėl:** atsakiau į pirmą klausimą ir grįžau į pradžią. Atsakymas įrenginyje išsaugotas, bet pradžia apie tai nesako, o situacija vėl prasideda nuo pirmo klausimo, be pažymėto ankstesnio pasirinkimo. Išsigandusį žmogų dažnai pertraukia skambutis.
- **Ką padaryti:** pradžioje virš sąrašo „Tęsti: Atleido iš darbo (2 iš 6)“ ir „Pradėti iš naujo“; grįžus atgal ankstesnis atsakymas pažymėtas (ir skaitytuvui, `aria-pressed`).
- **Kaip tikrinsiu:** uždarau kortelę po 2 klausimo, atidarau pradžią; mygtukas nuveda į 3 klausimą; „atgal“ rodo pasirinktą atsakymą.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 17:10, 34435bf: „Tęsti: Atleido iš darbo (2 iš 6)“ veda į tikslų klausimą, „atgal“ rodo įrašytą datą)

### U50. Užliejimas: pridėti stipriausią argumentą
- **Kodėl:** pretenzija remiasi tik bendrais straipsniais (6.263, 6.246–6.249), kur kaimynas ginčija kaltę. Kai trūko žarnelė ar vamzdis jo bute, jis atsako **be kaltės** (CK 6.266 str., LAT biuletenis Nr. 62).
- **Ką padaryti:** klausimas „Kas nutiko viršuje?“: trūko vamzdis, žarnelė, prietaisas / paliko atsuktą čiaupą / nežinau. Pirmu atveju pretenzijoje 6.266 str. ir sakinys „Atsakote net tada, jei nesate kaltas“; antru – bendri straipsniai; nežinant – abu: pirma 6.266, paskui bendri. Atsakymas kaimynui į „aš nekaltas“ antrame rašte.
- **Kaip tikrinsiu:** trys raštai, žyma „pasitikrink“ lieka.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 5 rate, 27d98c7: trys pretenzijos skirtingos ir tikslios)

### U51. Spausdintas planas
- **Kodėl:** atleidimo planas – 7 lapai. Popieriuje lieka nenaudingi „Keisti“, įvesties laukelis su pavyzdžiu „1500“ (atrodo, lyg tai būtų mano alga) ir du puslapiai šaltinių smulkiu šriftu.
- **Ką padaryti:** spausdinant slėpti mygtukus, nuorodas „Keisti“ ir tuščius laukelius; šaltinius – vienoje eilutėje „Šaltiniai: programoje“, o visą sąrašą tik pasirinkus; tikslas iki 4 lapų.
- **Kaip tikrinsiu:** tas pats atvejis PDF, ne daugiau 4 lapų, žodžio „Keisti“ nėra.
- **Svarba:** vidutinė. **Būsena:** atlikta (patikrinta 17:10, 34435bf: 7 → 4 lapai, „Keisti“ ir „1500“ nebėra)

### U52. Klaidos laukuose, kurios kainuoja pinigus
- **Kodėl:** į sąskaitos numerį, asmens kodą ir telefoną įrašiau vardą, o programa nieko nepasakė ir padarė dokumentą. Vienas supainiotas sąskaitos skaitmuo – pinigai negrįžta laiku, prašymą teks taisyti. (Pats dokumentas atlaikė: 4 lapai, lenkiškos ir kirilicos raidės, ilgas tekstas; PDF ir Word sutampa.)
- **Ką padaryti:** švelnus patikrinimas išėjus iš lauko, eksporto neblokuoti: IBAN (LT + 18 skaitmenų, kontrolė mod 97), asmens kodas (11 skaitmenų ir kontrolinis skaitmuo) arba data, įmonės kodas (9 skaitmenys), el. paštas, telefonas. Tekstas: „Patikrink: sąskaitos numeryje turi būti LT ir 18 skaitmenų.“ Tarpus leisti. Reikšmių niekur nerašyti į konsolę. Kelių lapų dokumente apačioje „1 iš 4“.
- **Kaip tikrinsiu:** LT12 1000 0111 0100 1000 tinka, LT13 1000 0111 0100 1000 netinka; asmens kodas su klaidingu paskutiniu skaitmeniu; tuščias laukas nebaramas.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 17:10, 34435bf: sąskaita, asmens kodas, el. paštas, telefonas; kodas į saugyklą nepatenka)

## 3 ratas, 15:26, šaka 5146218: NAUJOS UŽDUOTYS (imk iš čia, paskui likusias U25–U27, U29, U30, U32)

Didelis žingsnis: planas telefone sutrumpėjo daugiau nei tris kartus, atsirado „ką atsakė kita pusė“ ir vieno lapo planas. 523 vienetų testai praeina. Naršyklės testai: 85 iš 86, vienas nestabilus (U37).

### U33. Antrame žingsnyje programa klaidingai gąsdina „Laikas kreiptis toliau jau praėjo“
- **Kodėl:** žmogus pasako „draudikui pretenziją pateikiau, jis tyli“, o antraštė rašo, kad laikas praėjo ir kad dabar reikia „pranešti draudikui“. Pasenęs tik **pirmo** žingsnio terminas (pranešti per 3 d. d.), kurį jis jau atliko. Tikrasis terminas – 2027-12-01. Žmogus gali nuleisti rankas be reikalo. Patikrinau visus 4 687 antro žingsnio planus: 49 su klaidinga ar abejotina antrašte. Keliai: atleido `atsiimk`/`gincyk` → tyli (terminas `atsiimti`); eismo-ivykis `pranesk`/`gincas` → tyli (`pranesti`); pardavejas `atsisakymas`, `atsisakymas_p`, `parduotuvei`, `gincas` → puse; antstolis `dalimis` → atsisake/tyli (`raginimas`); saskaita `atjungimas` (`atjungimas`).
- Ta pati priežastis: atsakius „darbdavys nesutinka“ po kreipimosi į komisiją, kortelėje toliau „Prašymas darbo ginčų komisijai, liko 24 dienos“, nors prašymas jau pateiktas. Mirties kelyje po atsisakymo „dabar“ siūloma vėl pateikti tą patį prašymą.
- **Ką padaryti:** kai žmogus pasako, kad raštas išsiųstas, ankstesnio žingsnio terminas ir veiksmas laikomi atliktais: dingsta iš antraštės, kortelės, „dabar“, lapo ir kalendoriaus. Kortelėje – tik šio žingsnio terminas; jei jo nėra, kortelės nėra. Tikrai praėjęs šio žingsnio terminas rodomas kaip iki šiol.
- **Kaip tikrinsiu:** ta pati visų antro žingsnio kelių patikra: 0 antraščių „praėjo“ dėl pirmo žingsnio termino. Pridėk tokį testą.
- **Svarba:** kritinė. **Būsena:** atlikta (patikrinta 4 rate, 1234dac: 13 362 antro žingsnio planai, 0 klaidingų „praėjo“)

### U34. Paieška: viena pavojaus frazė ir per dažnas „tokios situacijos dar neturime“
- **Kodėl:** „naktimis noriu viską baigti“ siunčia į savivaldybę. „Man liūdna ir vieniša“ yra įrašyta į `testai/svetimi.ts` kaip svetima tema, o žmogui reikia emocinės paramos linijos. „Šefas neišmoka pinigų“ ir „company owes me wages“ yra mūsų tema, bet atmetamos. „Mano vaiką muša mokykloje“ gauna tekstą, skirtą pačiam vaikui.
- **Ką padaryti:** (a) „viską baigti“, „užbaigti viską“, „nebūti“, „dingti iš gyvenimo“ → krizės kortelė; (b) liūdesys, vienatvė, nerimas → švelnesnė kortelė „Nori su kuo nors pasikalbėti?“ su paramos linijomis, be raudono pavojaus; (c) darbdavio sinonimai: šefas, bosas, vadovas, direktorius, firma + neišmoka, nemoka, skolingas; (d) tėvams: „mano vaiką“ → tekstas tėvams; (e) svetimoms temoms tikslesnis kelias: alimentai, skyrybos, atšauktas skrydis dabar visi veda „į savivaldybę“.
- **Kaip tikrinsiu:** 20 naujų frazių. „Noriu baigti sutartį“, „noriu baigti mokyklą“ krizės kortelės rodyti neturi.
- **Svarba:** kritinė (a), kita aukšta. **Būsena:** atlikta (patikrinta 4 rate, 1234dac: 12 iš 13 pavojaus frazių, likutis U42)

### U35. Terminų tikslumas dokumentuose
- **Kodėl:** (1) Darbas baigėsi lapkričio 27 d., mėnuo baigėsi sekmadienį, gruodžio 27 d. Pirmadienį prašyme rašome „teikiu nepraėjus mėnesiui“. Tai formaliai netiesa, nors terminas nepraleistas. (2) Bauda: ANK 623 str. 20 dienų skaičiuoja nuo nutarimo kopijos **išsiuntimo ar išdavimo**, ne nuo gavimo. Kai saugi data praeina, programa tvirtai rodo datą nuo gavimo dienos ir jokio įspėjimo nėra (nutarimas 12-10, gautas 12-16, šiandien 01-02 → rodo 01-05).
- **Ką padaryti:** (1) „Mėnesio terminas baigėsi ne darbo dieną, {data}, todėl prašymą teikiu artimiausią darbo dieną.“ (2) Tokia data žymima „abejotina“; skunde atsargos prašymas atnaujinti terminą ir sakinys, kada nutarimas gautas; patarimas portale pažiūrėti išsiuntimo datą.
- **Kaip tikrinsiu:** abu pavyzdžiai plane, PDF ir `.ics`.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 4 rate, 1234dac: abu pavyzdžiai plane ir dokumente)

### U36. Jau atleistam vis dar rašoma kaip dirbančiam (U23 ir U28 likutis)
- **Kodėl:** atleista gruodžio 21 d. nėščia moteris sausio 15 d. skaito „Pranešk darbdaviui, kad laukiesi… Tada atleisti paprastai negali“, nors ji jau atleista. „Patikrink, ar įspėjo laiku“ rodoma, nors jau suskaičiuota 60 dienų vėlavimo. Atleistam dėl kaltės nerodoma, nuo kurios dienos bus išmoka.
- **Ką padaryti:** „Parašyk darbdaviui, kad atleidimo dieną laukeisi, pridėk pažymą ir paprašyk atleidimą atšaukti.“; suskaičiuotą rezultatą rodyti vietoj raginimo skaičiuoti; „Išmoka prasidėtų apie 2027 m. kovo 28 d., jei užsiregistruosi šiandien“.
- **Kaip tikrinsiu:** tie patys trys atvejai.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 4 rate, 1234dac)

### U37. Vieno lapo planas kartais išlenda už ekrano, todėl testas nestabilus
- **Kodėl:** `prieinamumas.spec.ts:27` krito 1 kartą visame rinkinyje ir 4 kartus iš 12 kartojant: `#/byla/t0/lapas` 320 px ekrane kartais 708 px pločio. Tai ne testo, o programos lenktynės: kol mastelis nesuskaičiuotas, A4 lapas rodomas tikro dydžio.
- **Ką padaryti:** kol mastelis nežinomas, lapą slėpti arba rėmui duoti `overflow: hidden`; mastelį skaičiuoti `useLayoutEffect`. Testų nekartoti „kol praeis“.
- **Kaip tikrinsiu:** `--repeat-each=20` – 0 kritimų.
- **Svarba:** vidutinė. **Būsena:** atlikta (patikrinta 4 rate, 1234dac: d48fd0c: 20 kartojimų abiejuose dydžiuose, 0 kritimų)

### U38. Kai atsisako ar tyli įstaiga: skundas LAGK arba „Sodros“ valdybai
- **Kodėl:** mirties, gimimo ir sąskaitų keliai baigiasi prašymu „peržiūrėti“ tai pačiai įstaigai ir patarimu eiti pas teisininką. Yra greitas kelias be teismo, o terminas trumpas ir programa jo neskaičiuoja. Kartotinis prašymas gali kainuoti praleistą terminą.
- **Ką padaryti:** pagal `DUOMENYS/05-skundai-del-istaigu.md`: klausimas „Kas atsisakė?“ → „Sodra“ (20 darbo dienų, valdybai) arba kita įstaiga (1 mėnuo, LAGK); terminas plane; du dokumentai pagal šabloną; perspėjimas, kad kartotinis prašymas termino gali nestabdyti; el. paštu reikia elektroninio parašo. Du mėnesius nuo 2027 m. rodyti **draudžiama**: tai tik projektas.
- **Kaip tikrinsiu:** pavyzdžiai iš DUOMENYS/05 (2027-01-08 ir 2027-01-12); dokumente visi rekvizitai.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 4 rate, 1234dac: 2027-01-08 ir 2027-01-12 sutampa)

### U39. Pagalbininko režimas: kas pasirašo
- **Kodėl:** „Pildau už kitą žmogų“ yra puiki mintis, bet niekur nepasakyta, kad pasirašyti turi pats žmogus arba atstovas, turintis įgaliojimą. Anūkas pasirašys pats ir prašymo gali nepriimti.
- **Ką padaryti:** prie dokumento ir pateikimo žingsnio: „Pasirašyti turi {vardas}. Jei pasirašai tu, reikia įgaliojimo, jį pridėk.“ Mirties situacijoje šio režimo nesiūlyti mirusiojo vardu.
- **Kaip tikrinsiu:** 3 situacijos su režimu ir be jo.
- **Svarba:** vidutinė. **Būsena:** atlikta (patikrinta 4 rate, 1234dac: ekrane rodoma, kas pasirašo ir kad reikia įgaliojimo)

### U40. Šešios naujos situacijos (def04fd): pirma tikslumas, paskui kiekis
- **Kodėl:** skrydis, skyrybos, išlaikymas, skola, nedarbas ir dokumentai naudingi, bet jų beveik visi teiginiai yra tik iš ištraukų, o svarbiausi atsakymai pažymėti „neradome“. Situacijų daugiau **nebepridėk**, kol neatliktos U33–U38 ir U25–U27.
- **Ką padaryti:** pagal `DUOMENYS/06-naujos-situacijos.md`: „Sodros“ išlaikymo išmoka iki 185 Eur ir kreipimasis praėjus mėnesiui nuo antstolio; „Sodros“ sprendimo skundas per 20 darbo dienų; skyrybos bendru sutikimu – kada teismas nukreips pas notarą. Skyrybose klausimas apie smurtą jau yra, ir tai puiku. Išlaikymo kelyje padaryk tą patį: jei žmogus bijo kito tėvo, nesiūlyti susitikti ar derėtis akis į akį.
- **Kaip tikrinsiu:** 150 → 150 Eur, 300 → 185 Eur; 6 situacijų dokumentus perskaitysiu 4 rate; visi antro žingsnio keliai pagal U33.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 4 rate, 1234dac: 185 Eur yra; dokumentus perskaičiau, spragos U41 ir U43)

## 2 ratas, 14:41, šaka b2c1677: NAUJOS UŽDUOTYS (imk iš čia)

Puikus darbas: 451 + 60 testų praeina, mano nepriklausomas perėjimas per 10 584 planus skubių darbų ne vietoje neberado. Toliau ne kiekis, o tikslumas.

### U20. Dvi pavojaus frazės vis dar neatpažįstamos
- **Kodėl:** „tevas geria ir musasi“ veda pas kaimyną, „mane zagina“ rodo „tokios situacijos neturime“.
- **Ką padaryti:** pridėti sangrąžines formas (mušasi, daužosi, smaugiasi) su artimuoju; žagina, išžagino, tvirkina, lytiškai priekabiauja, liečia mane. Vaikui (žodžiai „mokykloje“, „patėvis“, „mama muša mane“) rodyti ir Vaikų liniją 116 111.
- **Kaip tikrinsiu:** 15 naujų frazių, kurių čia nerašau. „Darbdavys priekabiauja“ turi rodyti ir pagalbą, ir darbo kelią.
- **Svarba:** kritinė. **Būsena:** atlikta (patikrinta 3 rate, 5146218: 15 iš 16 mano naujų frazių; likusi U34)

### U21. Dokumentas pats pripažįsta, kad žmogus pavėlavo
- **Kodėl:** kai būsena „abejotina“, plane sakome „gal dar nevėlu“, o prašyme rašome „terminą praleidau dėl svarbios priežasties“. Kitos pusės teisininkas tuo pasinaudos. Antstolio skunde sakinys „Jei terminą skųsti praleidau“ yra net tada, kai liko 7 dienos.
- **Ką padaryti:** (a) abejotina: „Prašymą teikiu nepraėjus mėnesiui nuo darbo santykių pasibaigimo dienos ({data}), todėl laikau, kad terminas nepraleistas. Jei komisija manytų kitaip, prašau jį atnaujinti (Darbo kodekso 220 straipsnio 2 dalis), nes …“; (b) praėjo: dabartinis tekstas; (c) yra laiko: jokio sakinio apie terminą. Tą pačią trijų būsenų taisyklę taikyti visiems skundams ir prašymams (antstolis, teismo įsakymas, bauda).
- **Kaip tikrinsiu:** kiekvienam dokumentui su terminu trys būsenos, tekstus skaitau pats.
- **Svarba:** kritinė. **Būsena:** atlikta (patikrinta 3 rate, 5146218: atleidimo trys būsenos skiriasi teisingai; savaitgalio sakinys ir baudos skundas U35)

### U22. Skaičiuoklės rezultatas turi patekti į prašymą kaip argumentas
- **Kodėl:** programa jau žino „įspėjo 60 dienų per vėlai“, bet prašyme rašo tik „prašau patikrinti, ar tai padarė“. Stipriausias argumentas dingsta.
- **Ką padaryti:** „Man priklausė trijų mėnesių įspėjimas (Darbo kodekso 57 straipsnio 7 dalis). Įspėti turėjo iki 2026 m. rugsėjo 21 d., o įspėjo 2026 m. lapkričio 20 d., t. y. 60 dienų per vėlai.“ Jei įspėjo laiku, sakinio nėra. Taip pat netesybos: jei suma suskaičiuota, pasiūlyti mygtuką „Įrašyti į prašymą“. Tuščios antraštės „Kiti prašymai“ dokumente neturi likti (dabar lieka ir PDF).
- **Kaip tikrinsiu:** PDF trims atvejams: per vėlai, laiku, nežinoma data.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 3 rate, 5146218: 60, 85, 83 dienos ir „91 diena“ prašyme teisingos, laiku įspėjus sakinio nėra)

### U23. Planas nežino, kad paskutinė darbo diena jau praėjo
- **Kodėl:** atleistas gruodžio 21 d. žmogus gruodžio 28 d. skaito „Paskutinę darbo dieną patikrink…“, „Kitą dieną po paskutinės darbo dienos registruokis…“, „Jei duoda pasirašyti pranešimą…“ ir „Pasitikrink, ar įspėjo“, nors rezultatas jau suskaičiuotas.
- **Ką padaryti:** būsenos „dar dirba / jau nedirba“ iš datos. Jau nedirbančiam: „Patikrink, ar gavai visus pinigus. Terminas buvo gruodžio 21 d.“, „Registruokis Užimtumo tarnyboje šiandien“, netinkamus žingsnius slėpti. Praėjusio termino veiksme nerašyti „per 1 mėnesį nuo…“. Tą patį principą pritaikyti kitur (depozitas, eismo įvykis, mirtis).
- **Kaip tikrinsiu:** tas pats atvejis su paskutine diena 2026-12-21 ir 2027-01-15.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 4 rate, 1234dac: jau atleistam rašoma kaip atleistam)

### U24. Planas per ilgas: telefone 9 700–10 800 px, apie 12 ekranų
- **Kodėl:** pažadas yra „per 2 min.“. Išsigandęs žmogus tiek neperskaitys, o svarbiausia pasimeta.
- **Ką padaryti:** po žalios kortelės – „Pradėk nuo šių trijų“: ne daugiau 3 veiksmai su mygtukais. Visa kita (likę darbai, terminų smulkmenos, telefonas, klaidos, teisininkas, šaltiniai) suskleista su aiškiais pavadinimais ir skaičiumi. Nesikartoti: dabar tas pats terminas aiškinamas kortelėje, veiksme ir terminų sąraše. Spausdinant viskas atsiveria.
- **Kaip tikrinsiu:** atleidimo planas 390 px pločio suskleistas – ne daugiau 3 200 px; pirmas veiksmas su mygtuku matomas be slinkimo toliau nei 1,5 ekrano; ekrano skaitytuvo tvarka logiška.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 3 rate, 5146218: 24 planai, aukščiausias 3 159 px, buvo 10 229)

### U25. Paskutinę dieną pasakyti, kaip realiai suspėti
- **Kodėl:** „Paskutinė diena – šiandien“, o keturi pateikimo būdai lygiaverčiai. Vakare skyrius uždarytas, paštas taip pat.
- **Ką padaryti:** kai liko 0–1 d.: „Greičiausia internetu iki 24.00. Jei neši pats, spėk iki įstaigos darbo pabaigos“ (CK 1.122 str.). Prie įstaigos telefono rodyti „Dabar dirba iki 15.00“ arba „Dabar nedirba, skambink rytoj nuo 9.00“ pagal Vilniaus laiką, pietus, savaitgalius ir šventes. Prieššventinę dieną darbo laikas trumpesnis – perspėti.
- **Kaip tikrinsiu:** laikrodis 2026-12-28 14:30, 16:00, 2026-12-31 14:30, 2027-01-01 10:00.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 4 rate, 1234dac: 6 laikrodžiai, tarp jų pietūs, prieššventinė ir Naujieji; telefono laiko juosta Lietuvos laiko nekeičia)

### U26. Gedimas: neklausiama, kada prekė gauta
- **Kodėl:** atsakomybė galioja 2 metus nuo pristatymo, o įrodinėjimas pasikeičia po 1 metų. Nusipirkusiam prieš 3 metus programa vis tiek sako „atsako pardavėjas“.
- **Ką padaryti:** klausti gavimo datos (galima „nežinau“). Trys tekstai: iki 1 m. (įrodo pardavėjas), 1–2 m. (atsako, bet kad trūkumas buvo nuo pradžių, gali tekti įrodyti tau), virš 2 m. (įstatyminė garantija baigėsi, žiūrėk gamintojo garantiją; jei prekę jau taisė pagal garantiją po 2026-07-31, gali būti +1 m.).
- **Kaip tikrinsiu:** gavo 2026-06-01, 2025-06-01, 2024-06-01; ribinė diena 2024-12-28.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 4 rate, 1234dac: 7 datos, ribos 2 metai ir 1 metai teisingos)

### U27. Šventiniai ir metų sandūros testai per naršyklę
- **Kodėl:** šiandien gruodžio 28 d.; po trijų dienų keičiasi MMA, VRP, BSI ir Darbo kodekso redakcija. Išsaugotas 2026 m. planas, atidarytas 2027 m., turi likti teisingas.
- **Ką padaryti:** e2e su laikrodžiu 2026-12-31 23:55 ir 2027-01-02: sumos pagal **įvykio** metus, ne pagal šiandieną; teiginiai, kurių pastaboje „galioja iki 2026-12-31“, po Naujųjų virsta „pasitikrink“.
- **Kaip tikrinsiu:** mirtis gruodžio 30 d., planas atidarytas sausio 5 d.: pašalpa 592 Eur; gimė sausio 2 d.: 1 092 Eur; antstolio neliečiama suma 488 Eur nuo sausio.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 4 rate, 1234dac: gimė 12-30 → 1 036 Eur, 01-02 → 1 092 Eur; mirties sumą mačiau tik duomenyse, ne ekrane)

### U28. Atleistam dėl kaltės nedarbo išmoka tik po 3 mėnesių
- **Kodėl:** planas visiems sako „registruokis, kol neužsiregistravai, išmokos negausi“, bet atleistam dėl kaltės ji pradedama mokėti tik praėjus 3 mėnesiams (DUOMENYS/03). Žmogus liks be pinigų nepasiruošęs. Tai ir stiprus motyvas ginčyti atleidimą.
- **Ką padaryti:** kelyje „mano kaltė“: „Išmoką pradės mokėti po 3 mėnesių nuo registracijos, todėl registruokis iškart“ ir suskaičiuota data. Pasiūlyti savivaldybės socialinę pagalbą. Kitiems keliams – „nuo 8 dienos“; išeitinės kaip kliūties neminėti.
- **Kaip tikrinsiu:** kaltė, registracija 2026-12-28 → pradžia 2027-03-28; „nebėra darbo“ kelyje šio sakinio nėra.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 4 rate, 1234dac: kovo 28 d. rodoma ir plane, ir terminuose)

### U29. Daugiabutyje šildymo dėl skolos neatjungs
- **Kodėl:** gruodį tai didžiausia žmogaus baimė, o atsakymas įstatyme aiškus (Šilumos ūkio įst. 14 str.). Dabar programa kalba tik apie elektrą.
- **Ką padaryti:** kelyje „neturiu iš ko mokėti už šildymą“ pirmas raminantis sakinys: „Jei gyveni daugiabutyje, šildymo dėl skolos atjungti negali. Gali sustabdyti tik karštą vandenį, ir apie tai turi raštu įspėti prieš 10 dienų.“ Pridėti atsakymą „Gresia karšto vandens atjungimas“ su terminu ir raštu.
- **Kaip tikrinsiu:** daugiabutis ir nuosavas namas – skirtingi tekstai; įspėjimas gautas 2026-12-28 → ne anksčiau 2027-01-07.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 4 rate, 1234dac: daugiabutis ir namas skiriasi, 12-28 → 01-07)

### U30. Vienintelis būstas: 10 MMA riba
- **Kodėl:** „Ar atims butą?“ yra pirmas skolininko klausimas. Programa atsakymo nerodo, o duomenyse guli pasenę 2 030 Eur.
- **Ką padaryti:** antstolio kelyje aiškus atsakymas su suma pagal metus, dviem išimtimis (hipoteka, būsto vertė mažesnė už skolą) ir 36 mėnesių taisykle; pasiūlyti raštą antstoliui su pajamų skaičiavimu.
- **Kaip tikrinsiu:** 2026 m. rodo 11 530 Eur, 2027 m. 12 450 Eur; žyma „pasitikrink“ dėl išimčių.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 4 rate, 1234dac: 11 530 ir 12 450 Eur)

### U31. Smulkios, bet teisiškai svarbios dokumentų spragos
- **Kodėl:** rasta skaitant paruoštus raštus.
- **Ką padaryti:** (a) skundas dėl baudos: „Nutarimą gavau {data}“ dabar įrašoma ta pati diena, kai nutarimas priimtas. Klausti abiejų datų; terminą skaičiuoti pagal tą, kurią nurodo ANK 623 str., o jei žmogus gavimo dienos nežino, sakinio nerašyti. (b) Depozito prašymas vartotojų tarnybai: pridėti nuomotojo buveinės adresą, telefoną ir „Šis ginčas nėra nagrinėjamas teisme ar kitoje institucijoje“ (pardavėjo variante tai jau yra). (c) Paieška: „boss did not pay me“, „employer hasn't paid“ → nesumokėjo darbdavys.
- **Kaip tikrinsiu:** nutarimas 12-10, gautas 12-14: dokumente abi datos; depozito rašte visi DUOMENYS/02 rekvizitai; 5 naujos angliškos frazės.
- **Svarba:** vidutinė. **Būsena:** atlikta (patikrinta 3 rate, 5146218: rekvizitai yra; paieškos likutis U34)

### U32. „Patikrinta“ turi reikšti tai, ką sako
- **Kodėl:** SPRENDIMAI.md rašo „patikrinta: puslapį atidariau ir perskaičiau“, bet dalį teiginių perskaičiau aš neoficialioje svetainėje, o žmogui rodoma e-tar.lt nuoroda, kurios nė vienas neatidarėme. Pastaba apie tai yra tik duomenų faile.
- **Ką padaryti:** „Šaltinių“ puslapyje tokiems teiginiams rodyti: „Perskaityta kodekso tekste {svetainė}, oficialus aktas – nuoroda“. Apibrėžimą SPRENDIMAI.md pataisyti. Prie plano vieša eilutė: kada tikrinta ir kad tai ne teisininko konsultacija.
- **Kaip tikrinsiu:** `kaimynas-bauda-pirma` ir `atleido-dgk-rekvizitai` įrašai „Šaltinių“ puslapyje.
- **Svarba:** aukšta (pasitikėjimas). **Būsena:** atlikta (patikrinta 4 rate, 1234dac: 50 teiginių pažymėti kaip skaityti neoficialioje svetainėje)

## 1 ratas, 2026-12-28, patikrinta šaka claude/amazing-cerf-nbz37h, f66fc7e

Pats paleidau: surinkimas gerai, 236 vieneto testai ir 46 naršyklės testai praeina, konsolės klaidų nėra. Pagrindas stiprus. Žemiau tai, ko testai nemato.

### U0. Paieška pavojuje: smurtas ir mintys apie savižudybę
- **Kodėl:** įrašius „smurtas namuose“ pirmas pasiūlymas yra „Mirė artimas žmogus“. Įrašius „nebenoriu gyventi“ rašoma „Tokios situacijos dar neturime“ ir siūlomas teisininkas. Tokiu momentu tai gali pakenkti žmogui.
- **Ką padaryti:** prieš įprastą paiešką atpažinti šias temas (be nosinių, su klaidomis: smurtas, muša, grasina, bijau vyro / žmonos; nebenoriu gyventi, nusižudyti, savižudybė, nebematau prasmės). Rodyti ramią kortelę viršuje, be situacijų sąrašo po ja: vienas šiltas sakinys, 112, jei pavojus dabar, ir numeriai iš DUOMENYS/04 kaip paspaudžiami mygtukai. Jokių klausimynų ir jokių žodžių apie būdus.
- **Atsargiai:** „kaimynas grasina“ ir toliau veda pas kaimyną, „mirė mama“ – į mirties situaciją.
- **Kaip tikrinsiu:** 20 frazių sąrašas be nosinių ir 10 frazių, kurioms kortelės rodyti negalima. Veikia be interneto.
- **Svarba:** kritinė, daryti pirmą. **Būsena:** atlikta iš dalies (14 mano frazių: 12 gerai, 2 ne, žr. U20)

### U1. Kai terminas šiandien, darbas negali stovėti „Šią savaitę“
- **Kodėl:** žmogus, kurio paskutinė diena šiandien, mato veiksmą prie „Šią savaitę“ ir pavėluoja. Tai pavojingiausia rasta klaida.
- **Kaip pakartoti:** atleido → darbdavio valia → sužinojo 2026-11-24 → vaikas iki 3 m. → paskutinė diena 2026-12-31 → neteisingai. Šiandien 2026-12-28. Viršuje „Paskutinė diena – šiandien“, o „Pateik prašymą darbo ginčų komisijai“ yra „Šią savaitę“.
- **Ką padaryti:** veiksmą susieti su terminu. Jei liko 0–1 d. arba terminas praėjo, jis pirmas „Dabar pat“; 2–3 d. – „Šiandien“; kitaip kaip dabar. Galioja visoms 12 situacijų. Perskaičiuoti kas kartą atidarius išsaugotą planą, ne tik jį sukūrus.
- **Kaip tikrinsiu:** su laikrodžiu 2026-12-28 aprašytas kelias rodo DGK veiksmą pirmą. Testas eina per visų situacijų terminus su liko = −1, 0, 1, 3, 10.
- **Mastas:** perėjau visus kelius su 8 datomis (3 624 planai). 60 planų turi šį defektą: atleido (DGK), pardavėjas (14 d. atsisakymas), bauda (skundas ir pusė baudos), antstolis (skundas ir teismo įsakymas). „Nesusietas“ reiškia, kad veiksmas neturi to paties teiginio, kaip terminas.
- **Svarba:** kritinė. **Būsena:** atlikta (patikrinta 14:45, b2c1677: 10 584 planų su 8 datomis, 0 klaidų)

### U2. Praėjęs ar abejotinas DGK terminas neturi atbaidyti
- **Kodėl:** dažniausias tikras atvejis: įspėjo lapkričio 20 d., paskutinė diena gruodžio 21 d. Programa rodo „Praėjo prieš 7 dienas“, o antraštė vis dar sako „laiko mažai“. Žmogus numos ranka, nors atleistas prieš savaitę.
- **Ką padaryti:**
  1. Datą nuo sužinojimo palikti kaip saugią.
  2. Jei ji praėjo, bet nuo paskutinės darbo dienos dar nepraėjo mėnuo, rašyti: „Saugus terminas praėjo, bet nuo paskutinės darbo dienos mėnuo dar nesuėjo. Teik prašymą šiandien ir paprašyk atnaujinti terminą.“ Nuo kurios iš dviejų dienų skaičiuos komisija, nepatikrinta, todėl taip ir pasakyti.
  3. Antraštė ir santrauka turi keistis pagal būseną (yra laiko / skubu / praėjo). Tai taikyti visoms situacijoms.
  4. Prašyme DGK, kai terminas praėjęs, atsiranda privalomas laukas „Kodėl nespėjai“ ir atskiras prašymo punktas „Atnaujinti terminą (DK 220 str. 2 d.), nes …“. Kai terminas nepraėjęs, sakinio „Jei komisija manytų, kad praleidau terminą“ neturi būti: jis silpnina prašymą.
- **Kaip tikrinsiu:** trys planai (liko 20 d.; praėjo 7 d., bet paskutinė diena prieš 7 d.; praėjo 60 d.) turi tris skirtingas antraštes ir teisingus dokumentus.
- **Svarba:** kritinė. **Būsena:** atlikta iš dalies (antraštės gerai, dokumentas ne, žr. U21)

### U3. DGK prašyme trūksta privalomų rekvizitų
- **Kodėl:** Darbo kodekso 223 str. 2 d. (perskaityta, žr. DUOMENYS/01) reikalauja daugiau, nei turi šablonas. Nepašalinus trūkumų per 5 darbo dienas prašymas laikomas nepateiktu, o mėnesio terminas bėga. Dabar programa po šabloną su trūkumais rašo „Viskas įrašyta“.
- **Ką padaryti:** naudoti DUOMENYS/01 prašymo tekstą. Pridėti: „Ieškovas“ ir „Atsakovas“; ieškovo asmens kodas arba gimimo data; telefonas ir sąskaitos numeris (privalomi); įmonės kodas; pasirinkimas „noriu grįžti į darbą / nenoriu“ (keičia reikalavimą); pasirenkami prašymai dėl nuotolinio posėdžio ir dokumentų el. paštu. **Asmens kodo neišsaugoti** įrenginyje: įvedamas tik generuojamam failui arba paliekamas brūkšnys su priminimu įrašyti ranka. Pasakyti, kur rasti įmonės kodą.
- **Smulkiau, rasta skaitant .pdf:** po žmogaus parašyto sakinio be taško dokumente taško nėra („priėmė kitą žmogų“); nuorodos „(Darbo kodeksas, 220 str. 1 d.)“ turi būti „(Darbo kodekso 220 straipsnio 1 dalis)“; reikalavimas „priteisti visas nesumokėtas sumas“ be sumos ir pavadinimo per abstraktus.
- **Kaip tikrinsiu:** .docx ir PDF skaitau kaip komisijos sekretorius pagal 8 punktų sąrašą; „Viskas įrašyta“ nerodoma, kol trūksta privalomo punkto; po asmens kodo įvedimo jo nėra `localStorage`.
- **Svarba:** kritinė. **Būsena:** atlikta iš dalies (asmens kodo saugykloje nėra, rekvizitai yra; liko U21–U22)

### U4. „Kreipkis į VVTAT“ per anksti ir nerodomas pardavėjo terminas grąžinti pinigus
- **Kodėl:** jei pardavėjui parašyta vakar, antraštė liepia kreiptis į tarnybą, nors pardavėjas dar turi 14 dienų atsakyti. Tarnyba tokį prašymą atmes.
- **Kaip pakartoti:** pardavėjas → internetu iš Lietuvos → persigalvojau → gavau 2026-12-20 → taip, negrąžina → rašiau 2026-12-27.
- **Ką padaryti:** jei nuo rašto nepraėjo 14 d. ir pardavėjas neatsisakė, antraštė „Palauk atsakymo iki {data}“, veiksmas VVTAT pereina į „Vėliau“ su data. Pridėti klausimą „Ką atsakė pardavėjas?“: tyli / atsisakė / pažadėjo, bet nemoka. Jei atsisakė, į VVTAT galima iškart. Kai atsisakyta internetinio pirkimo, terminuose rodyti „Pardavėjas turi grąžinti pinigus“ (14 d. nuo pranešimo gavimo).
- **Kaip tikrinsiu:** keturi keliai su skirtingomis datomis ir atsakymais; nė vienas nesiunčia į VVTAT per anksti.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 14:45, b2c1677: paspaudžiau kaip vartotojas)

### U5. „Ar kuris nors iš šių tau tinka?“ – leisti pažymėti kelis
- **Kodėl:** žmogus gali laukti kūdikio, auginti ketverių metų vaiką ir sirgti. „Rinkis pirmą tinkamą“ atima apsaugas. Be to, auginantis vaiką iki 3 m. automatiškai priklauso ir „iki 14 m.“ grupei, bet trigubo įspėjimo jam nerodo.
- **Ką padaryti:** klausimo tipas „keli atsakymai“ (žymimieji langeliai ir „Niekas netinka“). Atskirti „iki pensijos mažiau nei 5 m.“ (dvigubas) nuo „mažiau nei 2 m.“ (trigubas). Trigubas taip pat nėščioms ir sergantiems sunkia liga su pažyma (DK 57 str. 7 d.).
- **Kaip tikrinsiu:** nėščia + vaikas 4 m. + serga: plane visos trys apsaugos ir trigubas įspėjimas.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 14:45, b2c1677: nėščia + vaikas + serga: visos trys)

### U6. Įspėjimo laiko ir išeitinės skaičiuoklė atleidimo plane
- **Kodėl:** dabar parašyta „patikrink, ar įspėjo laiku“. Geriausias pasaulyje produktas patikrina pats: datas jau turi.
- **Ką padaryti:** paklausti darbo pradžios datos ir (nebūtinai) vidutinio mėnesio atlyginimo „ant popieriaus“. Parodyti: „Turėjo įspėti iki …“, „Įspėjo … dienų per trumpai“, „Išeitinė apie … Eur prieš mokesčius“ (57 str.: 2 VDU, iki metų 0,5 VDU; 59 str.: ne mažiau 6 VDU). Atlyginimo suma nesaugoma be reikalo ir niekur nesiunčiama.
- **Kaip tikrinsiu:** 8 atvejai su ranka suskaičiuotais atsakymais, tarp jų lygiai 1 metai darbo ir įspėjimas per Kalėdas.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 14:45, b2c1677: 3 atvejai sutapo)

### U7. Pirkimo keliai, kurių trūksta
- **Kodėl:** paieška randa „temu“, „aliexpress“, bet tarp atsakymų ne ES pardavėjo nėra. Nėra ir paslaugų (kelionė, sporto klubas, renginys) bei bankrutavusio pardavėjo.
- **Ką padaryti:** pridėti atsakymus „Iš ne ES parduotuvės (pvz., Kinijos)“, „Tai buvo paslauga, ne prekė“ ir patarimą, kai pardavėjas bankrutavo ar dingo. Ne ES atveju pirmas kelias: platformos ginčas ir bankas; VVTAT ar ECC nežadėti.
- **Kaip tikrinsiu:** „temu negrazina pinigu“ paieškoje → planas be pažado, kad padės ECC.
- **Svarba:** vidutinė. **Būsena:** atlikta (patikrinta 14:45, b2c1677: ne ES kelias be ECC pažado)

### U8. Darbdavio valia (DK 59 str.) netinka valstybės ir savivaldybių įstaigoms
- **Kodėl:** 59 str. 1 d. išskiria biudžetines įstaigas, valstybės ir savivaldybės įmones, tokias viešąsias įstaigas ir Lietuvos banką. Jei mokytoją atleido „darbdavio valia“, tai stiprus argumentas, o programa jo nemini.
- **Ką padaryti:** plane po „darbdavio valia“ pridėti: „Jei dirbi valstybės ar savivaldybės įstaigoje, taip atleisti negali“, ir jungiklį, kuris įrašo šį argumentą į DGK prašymą.
- **Kaip tikrinsiu:** planas ir dokumentas su jungikliu ir be jo.
- **Svarba:** vidutinė. **Būsena:** atlikta (patikrinta 14:45, b2c1677)

### U9. Teisinė klaida: vaikas iki 3 m. ir „darbdavio valia“
- **Kodėl:** plane po „darbdavio valia“ + „auginu vaiką iki 3 metų“ rašoma „Be tavo kaltės atleisti neturėtų“, o DGK prašyme tai įrašoma kaip argumentas. DK 61 str. 3 d. vaiko iki 3 m. apsaugą sieja su **57 str. 1 d. 1–3 p.** Darbdavio valia (59 str.) draudžiama tik esantiems nėštumo ir gimdymo, tėvystės ar vaiko priežiūros atostogose. Žmogus remtųsi netinkamu argumentu.
- **Ką padaryti:** apsaugą „vaikas iki 3 m.“ rodyti tik keliui „nebėra darbo“. Keliui „darbdavio valia“ klausti „Ar dabar esi vaiko priežiūros (ar nėštumo, tėvystės) atostogose?“; jei taip, argumentas stiprus. Keliui „priežasties nežinau“ rašyti sąlygiškai.
- **Kaip tikrinsiu:** trys keliai, planas ir dokumentas; testas neleidžia 61 str. 3 d. argumento be tinkamo pagrindo.
- **Svarba:** kritinė. **Būsena:** atlikta (patikrinta 14:45, b2c1677)

### U10. Pasenę duomenys: netesyboms 6 mėnesių ribos nebėra
- **Kodėl:** `nesumokejo-147-netesybos` sako „ne daugiau kaip už 6 mėnesius“. Dabartinėje redakcijoje tokios ribos nėra; ji taikoma tik jei atsiskaityti turėjo iki 2026-06-06 (DUOMENYS/01). Atleidimo kelyje „noriu visų pinigų“ apie netesybas išvis neužsimenama, nors tai dažnai didžiausia suma.
- **Ką padaryti:** pataisyti teiginį; atleidimo plane ir prašyme pridėti reikalavimą dėl netesybų pagal 147 str. 2 d.; paprasta skaičiuoklė: skola, vidutinis atlyginimas, uždelsti mėnesiai.
- **Kaip tikrinsiu:** VDU 2000, skola 2000, 7 mėn. → 14 000 Eur; skola 500, 2 mėn. → 1 000 Eur; terminas 2026-05-31, 8 mėn. → ne daugiau 6 × suma.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 14:45, b2c1677: 14 000 / 1 000 / 12 000 sutampa)

### U11. Trūksta 2 mėnesių termino pranešti apie gedimą
- **Kodėl:** pagal CK 6.364(1) str. apie trūkumą pardavėjui reikia pranešti per 2 mėnesius nuo pastebėjimo. Broko kelyje jokio termino nėra, tad žmogus gali jį praleisti.
- **Ką padaryti:** klausimas „Kada pastebėjai gedimą?“, terminas plane, ta pati data pretenzijoje. Jei praėjo: „Vis tiek rašyk: kad pavėlavai, turi įrodyti pardavėjas.“ Taip pat patikslinti senatį: 2 metai (1.125 str. 8 d.), ne „nepatikrinta“.
- **Kaip tikrinsiu:** pastebėjo 2026-12-31 → 2027-03-01; pastebėjo 2026-10-31 → 2026-12-31.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 14:45, b2c1677: 2026-10-31 → 2026-12-31)

### U12. Šaltinių būsenas atnaujinti pagal DUOMENYS
- **Kodėl:** beveik visur geltona „pasitikrink“. Išsigandęs žmogus tai skaito kaip „jie nežino“. Daug teiginių dabar perskaityti dabartinėje redakcijoje (54–65, 146, 147, 223 str. DK; 6.228(10), 6.228(11), 6.364(1) str. CK).
- **Ką padaryti:** pakelti į „patikrinta“ tik tuos, kurie DUOMENYS pažymėti „perskaityta“, su nuoroda iš lentelės. „Ištrauka“ lieka kaip buvo. Prie veiksmo rodyti ne daugiau kaip vieną žymą, o „patikrinta“ žymos visai nerodyti: ji nieko nekeičia.
- **Kaip tikrinsiu:** atleidimo plane geltonų žymų sumažėja bent perpus, nė vienas „ištrauka“ teiginys nepakeltas be pagrindo.
- **Svarba:** vidutinė. **Būsena:** atlikta (patikrinta 2 rate, b2c1677: 48 teiginiai pakelti arba nauji, „ištrauka“ 220 str. nepakeltas; geltonų žymų skaičiaus ekrane neskaičiavau; likutis U32)

### U13. VVTAT prašyme trūksta privalomų duomenų
- **Kodėl:** tarnyba prašo telefono, pardavėjo buveinės adreso, ginčo sumos ir ar tas pats ginčas nenagrinėjamas kitur (DUOMENYS/02). Trūkumams duoda bent 7 dienas, tada atmeta.
- **Ką padaryti:** papildyti šabloną; pridėti sakinį „Šis ginčas nėra nagrinėjamas teisme ar kitoje institucijoje“; patarti, kad Vilniuje gyvai dokumentų nepriima.
- **Kaip tikrinsiu:** dokumentą skaitau pagal DUOMENYS/02 sąrašą.
- **Svarba:** vidutinė. **Būsena:** atlikta (patikrinta 2 rate, b2c1677: buveinė, suma, „nenagrinėjamas“ yra; depozito variante trūksta, žr. U31)

### U14. Sukčiai: naujas ES teismo sprendimas labai sustiprina žmogaus padėtį
- **Kodėl:** 2026-10-15 ES Teisingumo Teismas (C-70/25) nusprendė, kad bankas neautorizuotą mokėjimą turi grąžinti iškart ir negali atsisakyti vien dėl kliento „didelio neatsargumo“. Programa apie tai nežino ir sako „visi nuostoliai gali tekti jam“.
- **Ką padaryti:** kelyje „mokėjimo nepatvirtinau“ įdėti teiginį ir sakinį į skundą bankui (tekstas DUOMENYS/03). Aiškiai atskirti: kai žmogus pats patvirtino pavedimą, sprendimas tiesiogiai nepadeda. Skunde Lietuvos bankui ta pati nuoroda.
- **Kaip tikrinsiu:** „ne aš“ kelio dokumente yra sprendimas C-70/25, „pats pervedžiau“ kelio dokumente jo nėra.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 2 rate, b2c1677: „ne aš“ dokumentuose C-70/25 yra, „pats pervedžiau“ nėra)

### U15. Mirtis: panaikintos taisyklės teiginys apie vėlesnės eilės įpėdinius
- **Kodėl:** `mirtis-palikimas-velesnes-eiles` remiasi CK 5.50 str. 4 d., kuri panaikinta. Pasitikėjęs žmogus lauktų ir praleistų 3 mėnesius.
- **Ką padaryti:** pakeisti: „Net jei esi ne pirmas eilėje, neteisk laiko: pareiškimą notarui paduok per 3 mėnesius nuo mirties.“ Seno teiginio niekur nerodyti.
- **Kaip tikrinsiu:** paieška visuose duomenyse ir „Šaltinių“ puslapyje: 5.50 str. 4 d. nebėra.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 2 rate, b2c1677: 5.50 str. 4 d. duomenyse nebėra)

### U16. Atjungimas per šventes ir šaltį
- **Kodėl:** dabar tarpušventis, tai pats aktualiausias klausimas, o programa sako, kad tokios taisyklės nerado. Ji yra (Elektros energetikos įstatymo 52 str. 2 p.), bet galioja tik pažeidžiamiems ir energijos nepriteklių patiriantiems žmonėms.
- **Ką padaryti:** kelyje „gresia atjungimas“ ir „jau atjungė“ klausti „Ar gauni pašalpą, kompensaciją už šildymą arba turi negalią?“. Jei taip: „Penktadienį, savaitgalį, per šventes ir prieš jas ar kai šalčiau nei −15 °C, atjungti negali“ ir sakinys rašte įmonei. Jei ne: nieko nežadėti.
- **Kaip tikrinsiu:** abu keliai; rašte yra straipsnis tik pirmu atveju.
- **Svarba:** vidutinė. **Būsena:** atlikta (patikrinta 2 rate, b2c1677: straipsnis rašte tik kai gauna paramą)

### U17. Bauda: neteisingas straipsnis ir trūkstamas 30 dienų terminas
- **Kodėl:** 20 dienų terminas yra ANK 623 str., programa į skundą rašo 621. Kai vairavo kitas, policija nurodo 30 kalendorinių dienų nuo protokolo išsiuntimo, o programa to termino „nerado“.
- **Ką padaryti:** pataisyti straipsnius (621/622/623/624); pridėti terminą ir dokumentą „Vairavo kitas asmuo“; skunde privalomas ROIK; patarti nuotraukos prašyti pirmą dieną, nes ją duoda iki 15 darbo dienų.
- **Kaip tikrinsiu:** protokolas išsiųstas 2026-12-01 → 2026-12-31; skundas turi visus DUOMENYS/03 rekvizitus.
- **Svarba:** aukšta. **Būsena:** atlikta (patikrinta 2 rate, b2c1677: 12-01 → 12-31, straipsniai 610, 623, 675; skundo likutis U21 ir U31)

### U18. Kai terminas nenukeliamas, bet įstaiga nedirba
- **Kodėl:** mirė 2026-12-14, 3 mėnesiai baigiasi 2027-03-14, sekmadienį. Programa teisingai nepažada nukėlimo, bet „nueiti pas notarą“ sekmadienį neįmanoma.
- **Ką padaryti:** terminams, kurių veiksmą atlieka įstaigoje ir kurie nenukeliami, rodyti „Spėk iki penktadienio, kovo 12 d.“ ir smulkiai tikrą datą. `.ics` priminimas nuo ankstesnės datos.
- **Kaip tikrinsiu:** mirties data 2026-12-14 → 03-12; 2026-12-24 → 03-24 (trečiadienis, be pakeitimo).
- **Svarba:** vidutinė. **Būsena:** atlikta (patikrinta 2 rate, b2c1677: 03-12 ir 03-24)

### U19. Paieška kitomis kalbomis
- **Kodėl:** „меня уволили“ ar „fired from job“ duoda „tokios situacijos neturime“, nors turime. Dokumentai turi likti lietuviški, tačiau rasti situaciją turi ir rusiškai, ukrainietiškai, lenkiškai ar angliškai rašantis žmogus.
- **Ką padaryti:** po 5–8 raktinius žodžius kiekvienai situacijai šiomis kalbomis ir viena eilutė ta kalba: planas lietuviškas, VDI ir teisinės pagalbos konsultacijų kalbas pasitikslinti telefonu.
- **Kaip tikrinsiu:** 24 frazės (po 2 kiekvienai situacijai).
- **Svarba:** žema. **Būsena:** atlikta (patikrinta 2 rate, b2c1677: 23 iš 24 frazių; „boss did not pay me“ veda į sąskaitas, žr. U31)
