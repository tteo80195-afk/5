/** Švelni įrašytų duomenų patikra. Nieko neblokuoja ir niekur nerašo reikšmių: tik pasako, ką dar kartą pažiūrėti. */
import { arData } from './datos.ts';
import type { Laukas } from './tipai.ts';

const be = (r: string) => r.replace(/[\s\u00a0.\-–]/g, '');

/** Tarptautinės sąskaitos kontrolė: raidės virsta skaičiais, o visas numeris dalijamas iš 97. */
export function arIban(reiksme: string): boolean {
  const r = be(reiksme).toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z\d]{11,30}$/.test(r) || (r.startsWith('LT') && !/^LT\d{18}$/.test(r))) return false;
  return [...(r.slice(4) + r.slice(0, 4))].reduce((liko, z) => Number(`${liko}${parseInt(z, 36)}`) % 97, 0) === 1;
}

/** Asmens kodas: 11 skaitmenų, galima gimimo data ir kontrolinis skaitmuo. */
export function arAsmensKodas(reiksme: string): boolean {
  const r = be(reiksme);
  if (!/^[1-6]\d{10}$/.test(r)) return false;
  const [lytis, ...kiti] = [...r].map(Number) as [number, ...number[]];
  const metai = 1800 + Math.floor((lytis - 1) / 2) * 100 + Number(r.slice(1, 3));
  // Senų žmonių koduose mėnuo ar diena gali būti nežinomi ir pažymėti nuliais.
  const [men, d] = [r.slice(3, 5), r.slice(5, 7)];
  if (men !== '00' && d !== '00' && !arData(`${metai}-${men}-${d}`)) return false;
  const sk = [lytis, ...kiti], liekana = (nuo: number) => sk.slice(0, 10).reduce((s, x, i) => s + x * (((i + nuo - 1) % 9) + 1), 0) % 11;
  const pirma = liekana(1), antra = liekana(3);
  return sk[10] === (pirma < 10 ? pirma : antra < 10 ? antra : 0);
}

const MENESIAI = /^(19|20)\d{2}\s*m\.?\s*(sausio|vasario|kovo|balandžio|gegužės|birželio|liepos|rugpjūčio|rugsėjo|spalio|lapkričio|gruodžio)\s*([1-9]|[12]\d|3[01])\s*d?\.?$/i;
/** Gimimo data taip, kaip ją žmonės rašo: 1990-01-31, 1990.01.31, 1990 01 31 arba žodžiais. */
export function arGimimoData(reiksme: string): boolean {
  const m = /^(\d{4})[\s.\-/]?(\d{2})[\s.\-/]?(\d{2})\.?$/.exec(reiksme.trim());
  return m ? /^(19|20)/.test(m[1]!) && arData(`${m[1]}-${m[2]}-${m[3]}`) : MENESIAI.test(reiksme.trim());
}

export const arPastas = (r: string) => /^[^\s@,;]+@[^\s@,;.]+(\.[^\s@,;.]+)+$/.test(r.trim());

/** Lietuviškas numeris (+370, 8 arba 0 ir dar 8 skaitmenys) arba užsienio numeris su pliusu. */
export function arTelefonas(reiksme: string): boolean {
  const r = reiksme.replace(/[\s\u00a0()./\-–]/g, '').replace(/^00/, '+');
  return /^(\+370|8|0)\d{8}$/.test(r) || (/^\+[1-9]\d{7,14}$/.test(r) && !r.startsWith('+370'));
}

/** Ką patikrinti lauke; `undefined`, jei viskas gerai, laukas tuščias arba jo netikriname. */
export function laukoPastaba(l: Pick<Laukas, 'id'>, reiksme: string | undefined): string | undefined {
  const r = reiksme?.trim();
  if (!r) return undefined;
  switch (l.id) {
    case 'saskaita': {
      if (arIban(r)) return undefined;
      if (/^LT\d{18}$/i.test(be(r))) return 'Patikrink sąskaitos numerį: bent vienas skaitmuo neteisingas arba sukeistas vietomis.';
      return /^(?!LT)[A-Z]{2}\d/i.test(be(r)) ? 'Patikrink sąskaitos numerį: jame yra klaida.' : 'Patikrink: sąskaitos numeryje turi būti LT ir 18 skaitmenų.';
    }
    case 'asmens_kodas': case 'vairuotojo_kodas': case 'skolininko_gimimas': case 'nuomotojo_gimimas':
      return arAsmensKodas(r) || arGimimoData(r) ? undefined
        : /^\d{11}$/.test(be(r)) ? 'Patikrink asmens kodą: bent vienas skaitmuo neteisingas.' : 'Patikrink: asmens kode turi būti 11 skaitmenų. Gali rašyti ir gimimo datą, pavyzdžiui, 1990-01-31.';
    // Kita pusė gali būti ir žmogus, ir įmonė: tinka įmonės kodas, gimimo data arba asmens kodas.
    case 'skolininko_kodas': return /^(\d{9}|\d{11}|\d{4}-\d{2}-\d{2})$/.test(r.trim().replace(/\s/g, '')) ? undefined : 'Patikrink: įmonės kode 9 skaitmenys, o gimimo data rašoma taip: 1990-01-31.';
    case 'darbdavio_kodas': case 'nuomotojo_kodas': return /^\d{9}$/.test(be(r)) ? undefined : 'Patikrink: įmonės kode turi būti 9 skaitmenys.';
    case 'pastas': return arPastas(r) ? undefined : 'Patikrink el. paštą: turi būti @ ir taškas, pavyzdžiui, vardas@pastas.lt.';
    case 'telefonas': case 'padejejo_tel': return arTelefonas(r) ? undefined : 'Patikrink telefono numerį: po +370 turi būti 8 skaitmenys.';
    case 'nuomotojo_telefonas': return arTelefonas(r) || arPastas(r) ? undefined : 'Patikrink: čia turi būti telefono numeris arba el. paštas.';
    default: return undefined;
  }
}
