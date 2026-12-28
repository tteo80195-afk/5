# 5
## Ką daryti, kai...

Gyvenimo situacijų vedlys Lietuvoje. Žmogus atsako į kelis klausimus ir gauna savo planą: ką daryti šiandien, iki kada, kur kreiptis, ką pasakyti telefonu ir paruoštą dokumentą.

Tai pagalbininkas, o ne teisininko konsultacija. Kas patikrinta, o kas ne, matyti programoje („Šaltiniai ir kas patikrinta“) ir faile [EIGA.md](EIGA.md).

### Paleisti

```bash
npm install
npm run dev
```

### Kur kas yra

- `duomenys/situacijos/` – klausimai, veiksmai, terminai, dokumentai, telefono scenarijai
- `duomenys/teiginiai/` – teisiniai teiginiai su šaltiniu, data ir patikros būsena
- `src/variklis/` – sprendimų medis, terminai, dokumentai, paieška
- `src/ui/` – ekranai
- `testai/`, `e2e/` – variklio ir naršyklės testai
- [SPRENDIMAI.md](SPRENDIMAI.md) – sprendimai ir abejonės
