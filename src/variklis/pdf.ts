import type { ParuostasDokumentas } from './dokumentas.ts';

const A4: [number, number] = [595.28, 841.89];
const KAIRE = 70, DESINE = 50, VIRSUS = 57, APACIA = 60, DYDIS = 12, EILUTE = 17;

export interface Sriftai { paprastas: ArrayBuffer | Uint8Array; storas: ArrayBuffer | Uint8Array }

export async function kaipPdf(p: ParuostasDokumentas, sriftai: Sriftai): Promise<Uint8Array> {
  const [{ PDFDocument }, fontkit] = await Promise.all([import('pdf-lib'), import('@pdf-lib/fontkit')]);
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(((fontkit as unknown as { default?: unknown }).default ?? fontkit) as Parameters<typeof pdf.registerFontkit>[0]);
  pdf.setTitle(`${p.antraste} ${p.paantraste}`);
  pdf.setLanguage('lt-LT');
  const r = await pdf.embedFont(sriftai.paprastas, { subset: false });
  const b = await pdf.embedFont(sriftai.storas, { subset: false });
  const zenklai = new Set(r.getCharacterSet());
  /** Ženklo, kurio šrifte nėra (pvz., šypsenėlės), nerašom – PDF dėl to neturi sugriūti. */
  const valyk = (t: string) => [...t.replace(/\t/g, ' ')].filter((c) => zenklai.has(c.codePointAt(0)!)).join('');

  let psl = pdf.addPage(A4);
  let y = A4[1] - VIRSUS;
  const vieta = (reikia: number) => { if (y - reikia < APACIA) { psl = pdf.addPage(A4); y = A4[1] - VIRSUS; } };

  const lauzyk = (tekstas: string, plotis: number, f = r): string[] => tekstas.split('\n').flatMap((eil) => {
    const rez: string[] = [];
    let dabar = '';
    for (const z0 of valyk(eil).split(' ')) {
      let z = z0;
      const bandom = dabar ? `${dabar} ${z}` : z;
      if (f.widthOfTextAtSize(bandom, DYDIS) <= plotis) { dabar = bandom; continue; }
      if (dabar) rez.push(dabar);
      while (f.widthOfTextAtSize(z, DYDIS) > plotis) {
        let n = z.length;
        while (f.widthOfTextAtSize(z.slice(0, n), DYDIS) > plotis) n--;
        rez.push(z.slice(0, n));
        z = z.slice(n);
      }
      dabar = z;
    }
    return [...rez, dabar];
  });

  const rasyk = (tekstas: string, o: { f?: typeof r; centras?: boolean; po?: number; itrauka?: number; zyma?: string } = {}) => {
    const f = o.f ?? r, itr = o.itrauka ?? 0, plotis = A4[0] - KAIRE - DESINE - itr;
    lauzyk(tekstas, plotis, f).forEach((eil, i) => {
      vieta(EILUTE);
      y -= EILUTE;
      const x = o.centras ? KAIRE + (plotis - f.widthOfTextAtSize(eil, DYDIS)) / 2 : KAIRE + itr;
      if (i === 0 && o.zyma) psl.drawText(o.zyma, { x: KAIRE + itr - 20, y, size: DYDIS, font: f });
      psl.drawText(eil, { x, y, size: DYDIS, font: f });
    });
    y -= o.po ?? 0;
  };
  const sarasas = (e: string[]) => e.forEach((x, i) => rasyk(x, { itrauka: 28, zyma: `${i + 1}.`, po: i === e.length - 1 ? 10 : 3 }));

  p.siuntejas.forEach((e) => rasyk(e)); y -= 14;
  p.gavejas.forEach((e) => rasyk(e)); y -= 18;
  rasyk(p.antraste, { f: b, centras: true });
  rasyk(p.paantraste, { f: b, centras: true, po: 6 });
  rasyk(p.data, { centras: true, po: 16 });
  const eiluciu = (t: string, itr = 0) => lauzyk(t, A4[0] - KAIRE - DESINE - itr).length;
  /** Vien parašas paskutiniame lape atrodo kaip iš kito rašto, todėl su juo keliauja ir paskutinė rašto dalis. */
  const PARASAS = 60, kartu = (h: number) => vieta(Math.min(h + PARASAS, A4[1] / 2));
  p.turinys.forEach((x, i) => {
    if (i === p.turinys.length - 1 && !p.priedai.length && x.tipas !== 'skyrius') {
      const e = x.tipas === 'pastraipa' ? [x.tekstas] : x.eilutes;
      kartu(e.reduce((a, y) => a + eiluciu(y, x.tipas === 'pastraipa' ? 0 : 28) * EILUTE + 10, 0));
    }
    if (x.tipas === 'skyrius') { vieta(EILUTE * 3); rasyk(x.tekstas, { f: b, po: 3 }); } else x.tipas === 'pastraipa' ? rasyk(x.tekstas, { po: 8 }) : sarasas(x.eilutes);
  });
  if (p.priedai.length) { kartu(EILUTE + p.priedai.reduce((a, y) => a + eiluciu(y, 28) * EILUTE + 5, 10)); rasyk('PRIDEDAMA:', { po: 3 }); sarasas(p.priedai); }
  vieta(PARASAS); y -= 30;
  rasyk(`${p.parasas}        ______________________ (parašas)`);
  const lapai = pdf.getPages();
  if (lapai.length > 1) lapai.forEach((l, i) => {
    const t = `${i + 1} iš ${lapai.length}`;
    l.drawText(t, { x: (A4[0] - r.widthOfTextAtSize(t, 10)) / 2, y: 30, size: 10, font: r });
  });
  return pdf.save();
}
