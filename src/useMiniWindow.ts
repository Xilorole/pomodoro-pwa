import {useEffect, useState} from 'react';

// Chrome、Edge、Firefox の新しい版だけにある。TypeScript の型はまだない
declare global {
  interface Window {
    documentPictureInPicture?: {requestWindow(size: {width: number; height: number}): Promise<Window>};
  }
}

function copyStyles(to: Document) {
  for (const sheet of document.styleSheets) {
    if (sheet.href && new URL(sheet.href).origin !== location.origin) {
      // Google Fonts は中身を読めないので、リンクのまま渡す
      const link = to.createElement('link');
      link.rel = 'stylesheet';
      link.href = sheet.href;
      to.head.append(link);
    } else {
      const style = to.createElement('style');
      style.textContent = Array.from(sheet.cssRules, r => r.cssText).join('\n');
      to.head.append(style);
    }
  }
}

/** 常に手前に出る小窓。対応していないブラウザでは open が undefined になる */
export function useMiniWindow() {
  const [mini, setMini] = useState<Window>();
  useEffect(() => {
    if (!mini) return;
    const closed = () => setMini(undefined);
    mini.addEventListener('pagehide', closed);
    return () => {
      mini.removeEventListener('pagehide', closed);
      mini.close();
    };
  }, [mini]);
  const pip = window.documentPictureInPicture;
  const open = pip && (async () => {
    const opened = await pip.requestWindow({width: 240, height: 120});
    copyStyles(opened.document);
    setMini(opened);
  });
  return {mini, open};
}
