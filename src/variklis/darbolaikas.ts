import { arDarboDiena, dataZodziais, pridekDienu, savaitesDiena } from './datos.ts';
import type { Institucija } from './tipai.ts';

type Laikas = NonNullable<Institucija['darbo_laikas']>;

/** Kiek minučių nuo vidurnakčio dabar Lietuvoje. */
export function vilniausMinutes(dabar: Date = new Date()): number {
  const [h, m] = new Intl.DateTimeFormat('lt-LT', { timeZone: 'Europe/Vilnius', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(dabar).split(':').map(Number) as [number, number];
  return h * 60 + m;
}

const minutes = (x: string) => { const [h, m] = x.split('.').map(Number) as [number, number]; return h * 60 + m; };
const zodziais = (m: number) => `${Math.floor(m / 60)}.${String(m % 60).padStart(2, '0')}`;
const rezis = (x: string) => x.split('–').map(minutes) as [number, number];

/** Šventės išvakarėse darbo diena viena valanda trumpesnė. */
const priesSvente = (data: string) => arDarboDiena(data) && savaitesDiena(data) !== 5 && !arDarboDiena(pridekDienu(data, 1));

function valandos(l: Laikas, data: string): [number, number] {
  const [nuo, iki] = rezis(savaitesDiena(data) === 5 ? l.v : l.i_iv);
  return [nuo, priesSvente(data) ? iki - 60 : iki];
}

/** „Dabar turėtų dirbti iki 15.00“ arba „Dabar nedirba. Skambink rytoj nuo 9.00“. */
export function arDirba(l: Laikas, data: string, min: number): { dirba: boolean; tekstas: string } {
  const trumpiau = priesSvente(data) ? ' Prieš šventę dirba trumpiau.' : '';
  if (arDarboDiena(data)) {
    const [nuo, iki] = valandos(l, data), pietus = l.pietus ? rezis(l.pietus) : undefined;
    if (min < nuo) return { dirba: false, tekstas: `Dabar nedirba. Skambink šiandien nuo ${zodziais(nuo)}.${trumpiau}` };
    if (pietus && min >= pietus[0] && min < pietus[1]) return { dirba: false, tekstas: `Dabar pietūs. Skambink šiandien nuo ${zodziais(pietus[1])}.${trumpiau}` };
    if (min < iki) return { dirba: true, tekstas: `Dabar dirba iki ${zodziais(pietus && min < pietus[0] ? pietus[0] : iki)}${pietus && min < pietus[0] ? `, po pietų nuo ${zodziais(pietus[1])} iki ${zodziais(iki)}` : ''}.${trumpiau}` };
  }
  let kita = pridekDienu(data, 1);
  while (!arDarboDiena(kita)) kita = pridekDienu(kita, 1);
  const kada = kita === pridekDienu(data, 1) ? 'rytoj' : dataZodziais(kita).replace(/^\d+ m\. /, '');
  return { dirba: false, tekstas: `Dabar nedirba. Skambink ${kada} nuo ${zodziais(valandos(l, kita)[0])}.` };
}
