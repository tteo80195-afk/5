import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { atspaudas } from '../irankiai/atspaudas.ts';

it('U58: paleisti/ka-daryti-kai.html surinktas iš dabartinio kodo ir duomenų', () => {
  const failas = readFileSync(join(import.meta.dirname, '../paleisti/ka-daryti-kai.html'), 'utf8');
  expect(/<meta name="atspaudas" content="([0-9a-f]+)"/.exec(failas)?.[1], 'failas pasenęs: paleisk npm run vienas-failas').toBe(atspaudas());
});
