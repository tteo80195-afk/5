/** Situacijų aprašai atkeliauja dalimis: pirmam ekranui jų nereikia, o lėtame telefone visi kartu ilgai krautųsi. */
import duomenys, { dalys } from 'virtual:duomenys';

const ikeltos = new Set<string>();
const kraunamos = new Map<string, Promise<void>>();
export const visosDalys = Object.keys(dalys);
/** Nežinoma situacija (sena byla) dalies neturi, todėl jos nelaukiame. */
export const truksta = (ids: string[]) => [...new Set(ids)].filter((id) => dalys[id] && !ikeltos.has(id));

function ikelk(id: string): Promise<void> {
  let p = kraunamos.get(id);
  if (!p) {
    p = dalys[id]!().then(({ default: d }) => {
      // Papildome tuos pačius objektus: juos jau naudoja paieška.
      Object.assign(duomenys.situacijos.find((s) => s.id === id)!, d.situacija);
      Object.assign(duomenys.teiginiai, d.teiginiai);
      ikeltos.add(id);
    }).finally(() => kraunamos.delete(id));
    kraunamos.set(id, p);
  }
  return p;
}
export const ikelkDalis = (ids: string[]) => Promise.all(truksta(ids).map(ikelk)).then(() => undefined);

/** Ramiai, po vieną, parsiunčia likusias situacijas, kad planas atsidarytų iškart ir be interneto. */
export async function ikelkLikusias() {
  for (const id of truksta(visosDalys)) {
    await new Promise<void>((r) => { if ('requestIdleCallback' in window) requestIdleCallback(() => r(), { timeout: 2000 }); else setTimeout(r, 200); });
    try { await ikelk(id); } catch { return; /* nėra ryšio: dalis atkeliaus tada, kai jos prireiks */ }
  }
}
