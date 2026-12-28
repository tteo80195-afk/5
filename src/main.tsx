import { render } from 'preact';
import '@fontsource-variable/atkinson-hyperlegible-next';
import './stilius.css';
import './papildai.css';
import { ikelkLikusias } from './dalys.ts';
import { gauk } from './saugykla.ts';
import { Programa } from './ui/programa.tsx';

const { nustatymai } = gauk();
Object.assign(document.documentElement.dataset, { tema: nustatymai.tema, tekstas: nustatymai.tekstas });
render(<Programa />, document.getElementById('app')!);

const tyliai = () => setTimeout(() => void ikelkLikusias(), 1500);
if (document.readyState === 'complete') tyliai(); else addEventListener('load', tyliai);

if (import.meta.env.PROD && import.meta.env.MODE !== 'vienas-failas' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => { /* veikia ir be jo, tik ne be interneto */ });
}
