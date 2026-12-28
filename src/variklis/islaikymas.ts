/** Didžiausia „Sodros“ vaiko išlaikymo išmoka vienam vaikui (teiginys `islaikymas-sodra-dydis`). */
export const ISMOKOS_RIBA = 185;

/** Teismo priteistos sumos dalis, kurios skolininkas nemoka, bet ne daugiau už ribą. */
export const sodrosIsmoka = (priteista: number, moka = 0) => Math.min(ISMOKOS_RIBA, Math.max(0, Math.round((priteista - moka) * 100) / 100));
