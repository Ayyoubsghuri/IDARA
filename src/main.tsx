import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { Safe } from './components/Safe.tsx';
import './index.css';
import { endSplash } from './splash.ts';

// Desktop app (Electron): the window has no title bar, IDARA's top bar replaces it.
if (window.ordoDesktop) {
  document.documentElement.classList.add('is-desktop');
  if (window.ordoDesktop.platform === 'darwin') document.documentElement.classList.add('is-mac');
}

createRoot(document.getElementById('root')!).render(<Safe><App /></Safe>);
endSplash();
