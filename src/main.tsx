import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {App} from './App';
import './base.css';
import {unlockAudio} from './device';
import {loadLibrary} from './storage';

const {urlError, ...library} = loadLibrary(location.search);
history.replaceState(null, '', location.pathname);
document.addEventListener('click', unlockAudio);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App initial={library} notice={urlError ? 'URL ignored (use ?plan=w25,r5&x=4)' : undefined} />
  </StrictMode>,
);

if (import.meta.env.PROD) navigator.serviceWorker?.register('./sw.js').catch(console.error);
