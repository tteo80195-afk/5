/** Iš ikona.svg padaro PNG: node irankiai/ikonos.mjs */
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
const svg = readFileSync('public/ikona.svg', 'utf8');
const n = await chromium.launch();
for (const [vardas, dydis, paraste] of [['ikona-192', 192, 0], ['ikona-512', 512, 0], ['ikona-maskable', 512, 56]]) {
  const p = await n.newPage({ viewport: { width: dydis, height: dydis } });
  await p.setContent(`<body style="margin:0;background:${paraste ? '#00573a' : 'transparent'}"><div style="padding:${paraste}px;width:${dydis - 2 * paraste}px">${svg}</div>`);
  await p.screenshot({ path: `public/${vardas}.png`, omitBackground: !paraste });
}
await n.close();
