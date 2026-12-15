// ネットワーク優先、失敗したらキャッシュ。更新が即反映され、オフラインでも開ける。
// Google Fonts (IBM Plex Sans JP) も同じ方法でキャッシュする。
const CACHE = 'timer-v1';
const OK_HOST = /^(fonts\.googleapis\.com|fonts\.gstatic\.com)$/;
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || (url.origin !== location.origin && !OK_HOST.test(url.host))) return;
  e.respondWith(fetch(e.request).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy));
    return res;
  }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
