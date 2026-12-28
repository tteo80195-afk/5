import type { ParuostasDokumentas } from './dokumentas.ts';

export async function kaipDocx(p: ParuostasDokumentas): Promise<Blob> {
  const { AlignmentType, Document, Footer, LevelFormat, PageNumber, Packer, Paragraph, TextRun } = await import('docx');
  const eil = (tekstas: string, o: { stora?: boolean; po?: number; lyg?: (typeof AlignmentType)[keyof typeof AlignmentType]; kartu?: boolean } = {}) =>
    new Paragraph({ alignment: o.lyg, keepNext: o.kartu, spacing: { after: o.po ?? 0 }, children: [new TextRun({ text: tekstas, bold: o.stora })] });
  const grupe = (eilutes: string[]) => eilutes.map((e, i) => eil(e, { po: i === eilutes.length - 1 ? 280 : 0 }));
  const saraso = (eilutes: string[], nr: number, kartu = false) => eilutes.map((e) =>
    new Paragraph({ keepNext: kartu, numbering: { reference: 'nr', level: 0, instance: nr }, spacing: { after: 80 }, children: [new TextRun(e)] }));
  const C = AlignmentType.CENTER;
  const doc = new Document({
    creator: '', title: `${p.antraste} ${p.paantraste}`,
    styles: { default: { document: { run: { font: 'Times New Roman', size: 24, language: { value: 'lt-LT' } }, paragraph: { spacing: { line: 276 } } } } },
    numbering: { config: [{ reference: 'nr', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.START, style: { paragraph: { indent: { left: 567, hanging: 397 } } } }] }] },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1701, right: 850 } } },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: C, children: [new TextRun({ size: 20, children: [PageNumber.CURRENT, ' iš ', PageNumber.TOTAL_PAGES] })] })] }) },
      children: [
        ...grupe(p.siuntejas), ...grupe(p.gavejas),
        eil(p.antraste, { stora: true, lyg: C, kartu: true }), eil(p.paantraste, { stora: true, lyg: C, po: 120, kartu: true }),
        eil(p.data, { lyg: C, po: 280 }),
        ...p.turinys.flatMap((b, i) => (b.tipas === 'skyrius' ? [eil(b.tekstas, { stora: true, po: 80, kartu: true })] : b.tipas === 'pastraipa' ? [eil(b.tekstas, { po: 160, kartu: !p.priedai.length && i === p.turinys.length - 1 })] : saraso(b.eilutes, i + 1, !p.priedai.length && i === p.turinys.length - 1))),
        ...(p.priedai.length ? [eil('PRIDEDAMA:', { po: 80, kartu: true }), ...saraso(p.priedai, 999, true)] : []),
        new Paragraph({ spacing: { before: 560 }, children: [new TextRun(`${p.parasas}        ______________________ (parašas)`)] }),
      ],
    }],
  });
  return Packer.toBlob(doc);
}
