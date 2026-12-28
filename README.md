# 5
## Ką daryti, kai...

Gyvenimo situacijų vedlys Lietuvoje. Žmogus atsako į kelis klausimus ir gauna savo planą: ką daryti šiandien, iki kada, kur kreiptis, ką pasakyti telefonu ir paruoštą dokumentą.

Tai pagalbininkas, o ne teisininko konsultacija. Kas patikrinta, o kas ne, matyti programoje („Šaltiniai ir kas patikrinta“) ir faile [EIGA.md](EIGA.md).

### Atsidaryti (nieko diegti nereikia)

1. **Atsisiųsk** failą [paleisti/ka-daryti-kai.html](paleisti/ka-daryti-kai.html): atidaryk nuorodą ir paspausk atsisiuntimo mygtuką dešinėje („Download raw file“).
2. **Kompiuteryje** dukart spustelėk atsisiųstą failą. Jis atsidarys naršyklėje ir veiks be interneto.
3. **Telefone** atidaryk jį per „Failai“ ir pasirink naršyklę, pavyzdžiui, „Chrome“.

Ką įrašai, lieka tik tavo įrenginyje. Atsisiuntus naujesnį failą, planai gali nepersikelti: prieš tai „Nustatymuose“ pasidaryk kopiją.

Patikrinta kompiuterio „Chrome“ naršyklėje. Tikrame telefone nebandyta. „iPhone“ failo peržiūra gali parodyti tik tuščią langą arba nesaugoti planų.

### Paleisti programuotojui

```bash
npm install
npm run dev
npm run vienas-failas   # iš naujo sukuria paleisti/ka-daryti-kai.html, trunka apie 2 s
```

### Kur kas yra

- `duomenys/situacijos/` – klausimai, veiksmai, terminai, dokumentai, telefono scenarijai
- `duomenys/teiginiai/` – teisiniai teiginiai su šaltiniu, data ir patikros būsena
- `src/variklis/` – sprendimų medis, terminai, dokumentai, paieška
- `src/ui/` – ekranai
- `testai/`, `e2e/` – variklio ir naršyklės testai
- [SPRENDIMAI.md](SPRENDIMAI.md) – sprendimai ir abejonės
