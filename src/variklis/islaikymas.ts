/** Didžiausia „Sodros“ vaiko išlaikymo išmoka vienam vaikui (teiginiai `islaikymas-sodra-dydis` ir `islaikymas-sodra-2027`). */
export const ismokosRiba = (diena: string) => (diena >= '2027-01-01' ? 195 : 185);

/** Teismo priteistos sumos dalis, kurios skolininkas nemoka, bet ne daugiau už ribą. */
export const sodrosIsmoka = (priteista: number, moka = 0, diena = '2026-12-28') => Math.min(ismokosRiba(diena), Math.max(0, Math.round((priteista - moka) * 100) / 100));
