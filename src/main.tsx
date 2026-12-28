import { render } from 'preact';
import '@fontsource-variable/atkinson-hyperlegible-next';
import './stilius.css';
import './papildai.css';
import { gauk } from './saugykla.ts';
import { Programa } from './ui/programa.tsx';

const { nustatymai } = gauk();
Object.assign(document.documentElement.dataset, { tema: nustatymai.tema, tekstas: nustatymai.tekstas });
render(<Programa />, document.getElementById('app')!);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => { /* veikia ir be jo, tik ne be interneto */ });
}
