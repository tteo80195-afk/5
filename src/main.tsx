import { render } from 'preact';
import '@fontsource-variable/atkinson-hyperlegible-next';
import './stilius.css';
import { Programa } from './ui/programa.tsx';

render(<Programa />, document.getElementById('app')!);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => { /* veikia ir be jo, tik ne be interneto */ });
}
