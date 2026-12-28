# Eiga

Būsena 2026-12-28. Dirbu pagal UZDUOTYS.md iš šakos `uzduotys`, paskui pagal PLANAS.md.

## Užduotys

| Nr. | Būklė | Pastabos |
|---|---|---|
| U0 | padaryta | Pavojaus kortelė vietoj situacijų. 45 frazės, kurioms ji rodoma, ir 19, kurioms ne, plius visi situacijų raktažodžiai. „Nusižudė brolis“ rodo ir numerius, ir mirties situaciją. Neatpažins visko: pvz., vien „nebegaliu“ kortelės nerodo. Numerių neskambinau. |
| U1 | padaryta | Testas eina per visų situacijų visus kelius su −1, 0, 1, 3, 10 likusių dienų. Kai plane yra pavojus gyvybei, pirmas lieka 112, terminas po jo. |
| U2 | padaryta | Keturios būsenos: yra laiko, skubu, abejotina, praėjo. |
| U3 | padaryta | DGK prašymas dviejose situacijose. Asmens kodas neišsaugomas. Darbdavio telefono lauko nėra. |
| U5 | padaryta | Pridėtas ir atsakymas apie vaiko priežiūros atostogas. |
| U6 | padaryta | 10 ranka suskaičiuotų atvejų. Atlyginimas neišsaugomas. |
| U8 | padaryta | Argumentas į prašymą patenka tik pažymėjus. |
| U9 | padaryta | Atostogos klausiamos kaip atskiras langelis, ne atskiras klausimas. |
| U10 | iš dalies | Teiginys pataisytas, netesybos įrašytos į prašymą. Skaičiuoklės dar nėra. |

## Veikia ir patikrinta testais

- 12 situacijų nuo klausimo iki dokumento. Kiekvienas medžio kelias baigiasi planu, kuriame yra veiksmų šiandien, dokumentas, telefono scenarijus, klaidos ir patarimas dėl teisininko.
- Terminų skaičiuoklė: darbo dienos, šventės, Velykos, mėnesio pabaiga. `.ics` failas su priminimais.
- Dokumentai į `.docx` ir PDF. Failus atidariau ir peržiūrėjau akimis.
- Paieška be nosinių ir su klaidomis: daugiau kaip 100 sakinių testas.
- Mano bylos: atlikti darbai, savi priminimai, trynimas. Spausdinimas.
- Darbas be interneto, įskaitant PDF ir Word.
- Automatinė WCAG AA patikra (axe) šviesioje ir tamsioje temoje, 320 px plotis su didžiausiu tekstu, valdymas klaviatūra.

## Neveikia arba nepadaryta

- Kai programa uždaryta, ji pati neprimena. Reikia įsidėti `.ics` į kalendorių.
- Didžiosios dalies įstatymų tekstų tiesiogiai atidaryti nepavyko. Tokie teiginiai pažymėti „pasitikrink“, o jų datos vadinamos preliminariomis.
- 36 teiginiai liko „nepatikrinta“. Jų terminai datomis nerodomi.
- Turinio nepatvirtino teisininkas.
- Neišbandyta tikrame telefone, „Safari“ ir su tikru ekrano skaitytuvu. Tikrinta tik su „Chromium“.
- Programa niekur nepublikuota.

## Rastos ir pataisytos klaidos

- Be interneto programa neatsidarydavo: naršyklė nerado išsaugotų failų dėl `Vary` antraštės.
- Tamsioje temoje šaltinių tekstas buvo neįskaitomas.
- Didžiausias tekstas siaurame ekrane išlįsdavo į šoną.
- PDF tyliai praleisdavo kirilicos raides varduose.
- Skubiame plane („skambink dabar“) ryškiausiai buvo rodoma „liko 395 dienos“. Dabar tolimi terminai matomi tik terminų sąraše.
- Tvarkantiems palikimą buvo rodomas įspėjimas „jei nesi tikras, ar žmogus mirė“. Dabar jis rodomas tik ten, kur tinka.
- Nuo „šiandien“ skaičiuojamas terminas išsaugotame plane kasdien slinko pirmyn. Dabar skaičiuojama nuo dienos, kai atsakyta.
- Avarijos vietoje ir ką tik mirus artimajam nebuvo rodoma suskaičiuota data. Dabar yra.
- Skundas dėl antstolio visada teigė „paduodu laiku“. Dabar prašo atnaujinti terminą, jei jis praleistas.
- Tekstai kreipėsi tik į vyrus („prieš siųsdamas“). Perrašyta neutraliai, tai tikrina testas.

## Turinio auditas (gruodžio 28 d.)

Kiekvienas plano sakinys sulygintas su teiginiu, kuriuo remiasi. Tai tikrina, ar programa sako tą patį, ką jos šaltinių sąrašas. Pačių įstatymų tai iš naujo nepatikrina. Svarbiausia, kas pataisyta:

- Auginantiems vaiką iki 14 metų buvo rodomas per trumpas įspėjimo apie atleidimą laikas.
- Kas pinigus sukčiams pervedė savo ranka, gaudavo raštą su teise, kuri galioja tik nepatvirtintam mokėjimui.
- Kas pažeidimą pripažino, gaudavo paaiškinimą „su pažeidimu nesutinku“.
- Priimant palikimą nebuvo įspėjimo, kad be apyrašo už skolas atsakoma visu savo turtu.
- Skundžiant antstolį nebuvo pasakyta apie galutinę 90 dienų ribą.
- Bankrutuojančios įmonės darbuotojai buvo siunčiami ne ten.
- Pirkėjai iš tolimų šalių buvo siunčiami į ES centrą, kuris jiems nepadeda.
- Atsirado naujos pabaigos: jau atjungta elektra, elektros skola, bankrotas, pirkinys ne iš ES, laukiama draudiko išmoka, per didelė bauda, bankui dar nerašyta.
