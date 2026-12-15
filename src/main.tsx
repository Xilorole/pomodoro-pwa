import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {App} from './App';
import './base.css';
import {unlockAudio} from './device';
import {loadLibrary, loadSession} from './storage';

const {urlError, ...library} = loadLibrary(location.search);
const session = loadSession(Date.now());
history.replaceState(null, '', location.pathname);
document.addEventListener('click', unlockAudio);
if (session) unlockAudio(); // 操作なしで音を許すブラウザもある。だめなら次のタップで有効になる

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App initial={library} session={session} notice={urlError ? 'URL ignored (use ?plan=w25,r5&x=4)' : undefined} />
  </StrictMode>,
);

if (import.meta.env.PROD) navigator.serviceWorker?.register('./sw.js').catch(console.error);
