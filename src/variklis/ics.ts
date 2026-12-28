import { pridekDienu } from './datos.ts';

export interface IcsIvykis {
  uid: string;
  data: string;
  pavadinimas: string;
  aprasymas: string;
  /** Prieš kiek dienų priminti (9 val. ryto). */
  priminti: number[];
}

const be = (data: string) => data.replaceAll('-', '');
const saugus = (t: string) => t.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** RFC 5545: eilutė ne ilgesnė kaip 75 baitai, tęsinys prasideda tarpu; raidės per pusę nepjaunamos. */
function lenk(eilute: string): string {
  const kod = new TextEncoder();
  const dalys: string[] = [];
  let dabar = '', baitai = 0;
  for (const r of eilute) {
    const b = kod.encode(r).length;
    if (baitai + b > (dalys.length ? 74 : 75)) { dalys.push(dabar); dabar = ''; baitai = 0; }
    dabar += r; baitai += b;
  }
  return [...dalys, dabar].join('\r\n ');
}

export function icsKalendorius(ivykiai: IcsIvykis[], dabar: Date = new Date()): string {
  const zyma = dabar.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const e = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ka daryti kai//LT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const i of ivykiai) {
    e.push('BEGIN:VEVENT', `UID:${i.uid}@ka-daryti-kai`, `DTSTAMP:${zyma}`,
      `DTSTART;VALUE=DATE:${be(i.data)}`, `DTEND;VALUE=DATE:${be(pridekDienu(i.data, 1))}`,
      `SUMMARY:${saugus(i.pavadinimas)}`, `DESCRIPTION:${saugus(i.aprasymas)}`, 'TRANSP:TRANSPARENT');
    for (const d of i.priminti) {
      const trigeris = d === 0 ? 'PT9H' : d === 1 ? '-PT15H' : `-P${d - 1}DT15H`;
      e.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${saugus(i.pavadinimas)}`, `TRIGGER:${trigeris}`, 'END:VALARM');
    }
    e.push('END:VEVENT');
  }
  e.push('END:VCALENDAR');
  return e.map(lenk).join('\r\n') + '\r\n';
}
