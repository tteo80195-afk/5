# Užduotys

Rašo projekto vadovas. Code skaito po kiekvieno darbo: imk viršutinę neatliktą. Kai baigi, savo EIGA.md parašyk užduoties numerį; būseną čia keičiu aš, kai patikrinu.
Teisiniai duomenys su šaltiniais: aplankas `DUOMENYS/`. Jei DUOMENYS prieštarauja `duomenys/teiginiai`, viršesnis tas, kurio šaltinis naujesnis ir tiesiogiai perskaitytas; neaiškumą įrašyk į SPRENDIMAI.md.

Būsenos: `nauja`, `tikrinama`, `atlikta (patikrinta)`, `grąžinta`.

## 1 ratas, 2026-12-28, patikrinta šaka claude/amazing-cerf-nbz37h, f66fc7e

Pats paleidau: surinkimas gerai, 236 vieneto testai ir 46 naršyklės testai praeina, konsolės klaidų nėra. Pagrindas stiprus. Žemiau tai, ko testai nemato.

### U1. Kai terminas šiandien, darbas negali stovėti „Šią savaitę“
- **Kodėl:** žmogus, kurio paskutinė diena šiandien, mato veiksmą prie „Šią savaitę“ ir pavėluoja. Tai pavojingiausia rasta klaida.
- **Kaip pakartoti:** atleido → darbdavio valia → sužinojo 2026-11-24 → vaikas iki 3 m. → paskutinė diena 2026-12-31 → neteisingai. Šiandien 2026-12-28. Viršuje „Paskutinė diena – šiandien“, o „Pateik prašymą darbo ginčų komisijai“ yra „Šią savaitę“.
- **Ką padaryti:** veiksmą susieti su terminu. Jei liko 0–1 d. arba terminas praėjo, jis pirmas „Dabar pat“; 2–3 d. – „Šiandien“; kitaip kaip dabar. Galioja visoms 12 situacijų. Perskaičiuoti kas kartą atidarius išsaugotą planą, ne tik jį sukūrus.
- **Kaip tikrinsiu:** su laikrodžiu 2026-12-28 aprašytas kelias rodo DGK veiksmą pirmą. Testas eina per visų situacijų terminus su liko = −1, 0, 1, 3, 10.
- **Svarba:** kritinė. **Būsena:** nauja

### U2. Praėjęs ar abejotinas DGK terminas neturi atbaidyti
- **Kodėl:** dažniausias tikras atvejis: įspėjo lapkričio 20 d., paskutinė diena gruodžio 21 d. Programa rodo „Praėjo prieš 7 dienas“, o antraštė vis dar sako „laiko mažai“. Žmogus numos ranka, nors atleistas prieš savaitę.
- **Ką padaryti:**
  1. Datą nuo sužinojimo palikti kaip saugią.
  2. Jei ji praėjo, bet nuo paskutinės darbo dienos dar nepraėjo mėnuo, rašyti: „Saugus terminas praėjo, bet nuo paskutinės darbo dienos mėnuo dar nesuėjo. Teik prašymą šiandien ir paprašyk atnaujinti terminą.“ Nuo kurios iš dviejų dienų skaičiuos komisija, nepatikrinta, todėl taip ir pasakyti.
  3. Antraštė ir santrauka turi keistis pagal būseną (yra laiko / skubu / praėjo). Tai taikyti visoms situacijoms.
  4. Prašyme DGK, kai terminas praėjęs, atsiranda privalomas laukas „Kodėl nespėjai“ ir atskiras prašymo punktas „Atnaujinti terminą (DK 220 str. 2 d.), nes …“. Kai terminas nepraėjęs, sakinio „Jei komisija manytų, kad praleidau terminą“ neturi būti: jis silpnina prašymą.
- **Kaip tikrinsiu:** trys planai (liko 20 d.; praėjo 7 d., bet paskutinė diena prieš 7 d.; praėjo 60 d.) turi tris skirtingas antraštes ir teisingus dokumentus.
- **Svarba:** kritinė. **Būsena:** nauja

### U3. DGK prašyme trūksta privalomų rekvizitų
- **Kodėl:** Darbo kodekso 223 str. 2 d. reikalauja daugiau, nei turi šablonas, o prašymas su trūkumais gali būti laikomas nepateiktu (223 str. 4 d.; VDI statistikoje tokių grąžinimų yra šimtai per metus). Žmogus tuo metu praranda mėnesio terminą.
- **Ką padaryti:** pridėti: ieškovo asmens kodas, o jei jo neturi, gimimo data; telefonas (DGK dokumente privalomas); atsakovo juridinio asmens kodas ir buveinės adresas; žodžiai „Ieškovas“ ir „Atsakovas“; atskiras skyrius „Reikalavimas“. **Asmens kodo neišsaugoti** įrenginyje: arba įvesti tik šiam failui, arba palikti brūkšnį ir priminti įrašyti ranka. Prie įmonės kodo parašyti, kur jį rasti (darbo sutartis, rekvizitai.lt arba Registrų centras).
- **Kaip tikrinsiu:** .docx ir PDF skaitau kaip komisijos sekretorius pagal DUOMENYS/01 sąrašą; `localStorage` po įvedimo asmens kodo nėra.
- **Svarba:** kritinė. **Būsena:** nauja

### U4. „Kreipkis į VVTAT“ per anksti ir nerodomas pardavėjo terminas grąžinti pinigus
- **Kodėl:** jei pardavėjui parašyta vakar, antraštė liepia kreiptis į tarnybą, nors pardavėjas dar turi 14 dienų atsakyti. Tarnyba tokį prašymą atmes.
- **Kaip pakartoti:** pardavėjas → internetu iš Lietuvos → persigalvojau → gavau 2026-12-20 → taip, negrąžina → rašiau 2026-12-27.
- **Ką padaryti:** jei nuo rašto nepraėjo 14 d. ir pardavėjas neatsisakė, antraštė „Palauk atsakymo iki {data}“, veiksmas VVTAT pereina į „Vėliau“ su data. Pridėti klausimą „Ką atsakė pardavėjas?“: tyli / atsisakė / pažadėjo, bet nemoka. Jei atsisakė, į VVTAT galima iškart. Kai atsisakyta internetinio pirkimo, terminuose rodyti „Pardavėjas turi grąžinti pinigus“ (14 d. nuo pranešimo gavimo).
- **Kaip tikrinsiu:** keturi keliai su skirtingomis datomis ir atsakymais; nė vienas nesiunčia į VVTAT per anksti.
- **Svarba:** aukšta. **Būsena:** nauja

### U5. „Ar kuris nors iš šių tau tinka?“ – leisti pažymėti kelis
- **Kodėl:** žmogus gali laukti kūdikio, auginti ketverių metų vaiką ir sirgti. „Rinkis pirmą tinkamą“ atima apsaugas. Be to, auginantis vaiką iki 3 m. automatiškai priklauso ir „iki 14 m.“ grupei, bet trigubo įspėjimo jam nerodo.
- **Ką padaryti:** klausimo tipas „keli atsakymai“ (žymimieji langeliai ir „Niekas netinka“). Atskirti „iki pensijos mažiau nei 5 m.“ (dvigubas) nuo „mažiau nei 2 m.“ (trigubas). Trigubas taip pat nėščioms ir sergantiems sunkia liga su pažyma (DK 57 str. 7 d.).
- **Kaip tikrinsiu:** nėščia + vaikas 4 m. + serga: plane visos trys apsaugos ir trigubas įspėjimas.
- **Svarba:** aukšta. **Būsena:** nauja

### U6. Įspėjimo laiko ir išeitinės skaičiuoklė atleidimo plane
- **Kodėl:** dabar parašyta „patikrink, ar įspėjo laiku“. Geriausias pasaulyje produktas patikrina pats: datas jau turi.
- **Ką padaryti:** paklausti darbo pradžios datos ir (nebūtinai) vidutinio mėnesio atlyginimo „ant popieriaus“. Parodyti: „Turėjo įspėti iki …“, „Įspėjo … dienų per trumpai“, „Išeitinė apie … Eur prieš mokesčius“ (57 str.: 2 VDU, iki metų 0,5 VDU; 59 str.: ne mažiau 6 VDU). Atlyginimo suma nesaugoma be reikalo ir niekur nesiunčiama.
- **Kaip tikrinsiu:** 8 atvejai su ranka suskaičiuotais atsakymais, tarp jų lygiai 1 metai darbo ir įspėjimas per Kalėdas.
- **Svarba:** aukšta. **Būsena:** nauja

### U7. Pirkimo keliai, kurių trūksta
- **Kodėl:** paieška randa „temu“, „aliexpress“, bet tarp atsakymų ne ES pardavėjo nėra. Nėra ir paslaugų (kelionė, sporto klubas, renginys) bei bankrutavusio pardavėjo.
- **Ką padaryti:** pridėti atsakymus „Iš ne ES parduotuvės (pvz., Kinijos)“, „Tai buvo paslauga, ne prekė“ ir patarimą, kai pardavėjas bankrutavo ar dingo. Ne ES atveju pirmas kelias: platformos ginčas ir bankas; VVTAT ar ECC nežadėti.
- **Kaip tikrinsiu:** „temu negrazina pinigu“ paieškoje → planas be pažado, kad padės ECC.
- **Svarba:** vidutinė. **Būsena:** nauja

### U8. Darbdavio valia (DK 59 str.) netinka valstybės ir savivaldybių įstaigoms
- **Kodėl:** 59 str. 1 d. išskiria biudžetines įstaigas, valstybės ir savivaldybės įmones, tokias viešąsias įstaigas ir Lietuvos banką. Jei mokytoją atleido „darbdavio valia“, tai stiprus argumentas, o programa jo nemini.
- **Ką padaryti:** plane po „darbdavio valia“ pridėti: „Jei dirbi valstybės ar savivaldybės įstaigoje, taip atleisti negali“, ir jungiklį, kuris įrašo šį argumentą į DGK prašymą.
- **Kaip tikrinsiu:** planas ir dokumentas su jungikliu ir be jo.
- **Svarba:** vidutinė. **Būsena:** nauja
