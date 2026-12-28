const K: Record<string, string> = {
  portfelis: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  pinigai: 'M3 6h18v12H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M6.5 12h.01M17.5 12h.01',
  krepsys: 'M5 8h14l-1 12H6zM9 11V7a3 3 0 0 1 6 0v4',
  bauda: 'M6 3h9l4 4v14H6zM15 3v4h4M9.5 12h6M9.5 16h6',
  raktas: 'M8 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8M11 12.200l8-8M15.500 7.700l3 3',
  garsas: 'M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11',
  automobilis: 'M3 16v-3l2.500-6h13l2.500 6v3zM6 16v2.500M18 16v2.500M3.500 12.500h17M7 14.300h.01M17 14.300h.01',
  zvake: 'M9 11h6v10H9zM12 11V8.500M12 8.500c-2-1.500-1.500-3.500 0-5.500 1.500 2 2 4 0 5.500M6 21h12',
  vaikas: 'M12 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M12 4c0-1.500 1-2 2-2M9.500 10.500h.01M14.500 10.500h.01M9.500 13.500c1.500 1.500 3.500 1.500 5 0',
  telefonas: 'M7 2.500h10v19H7zM10.500 18.500h3M12 7v4.500M12 14.200h.01',
  lempute: 'M9 17h6M10 20.500h4M8.500 14.500a6 6 0 1 1 7 0L15 17H9z',
  svarstykles: 'M12 3v17M7 20.500h10M5 6.500h14M5 6.500l-2.500 7h5zM19 6.500l-2.500 7h5z',
  namas: 'M3.500 11.500L12 4l8.500 7.500M6 9.500V20h12V9.500M10 20v-5.500h4V20',
  lektuvas: 'M12 2.500c1 0 1.500 1.500 1.500 3v4l7.500 5v2l-7.500-2.500v4l2.500 2v1.500l-4-1-4 1V20l2.500-2v-4L3 16.500v-2l7.500-5v-4c0-1.500.500-3 1.500-3z',
  ziedai: 'M9 8.500a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11M15 8.500a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11M7 5l2-2 2 2-2 2.500z',
  kortele: 'M3 5.500h18v13H3zM8.500 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4M5.500 16c.500-1.500 1.500-2 3-2s2.500.500 3 2M14 10h4.500M14 13.500h4.500',
  uzklausa: 'M4 4h16v13H4zM9 21h6M12 17v4M8 8.500h8M8 12.500h5',
  rodykle: 'M4 12h15M13 6l6 6-6 6',
  atgal: 'M20 12H5M11 6l-6 6 6 6',
  paieska: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13M15.500 15.500L21 21',
  varnele: 'M5 12.500l4.500 4.500L19 7',
  kalendorius: 'M4 6h16v14H4zM4 10.500h16M8 3.500V8M16 3.500V8',
  ragelis: 'M6.500 3.500l3 4-2 2.500c1 2.500 3 4.500 5.500 5.500l2.500-2 4.500 3c-.500 2.500-2 4-4 4C9.500 20 4 14 3.500 7.500c0-2 1-3.500 3-4z',
  dokumentas: 'M6 3h9l4 4v14H6zM15 3v4h4M9.500 11h6M9.500 14.500h6M9.500 18h4',
  spausdinti: 'M7 8V3h10v5M5 8h14v8h-2M5 8v8h2M7 13h10v8H7z',
  nustatymai: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.800v4.400M9 14.800v4.400',
  siuksles: 'M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500',
  ispejimas: 'M12 4L2.500 20h19zM12 10v4.500M12 17.200h.01',
};
export type IkonosVardas = keyof typeof K;
export const Ikona = ({ v }: { v: string }) => (
  <svg class="ikona" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={K[v] ?? K.dokumentas} /></svg>
);
export const arYraIkona = (v: string) => v in K;
