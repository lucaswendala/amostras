// Amostras · Etiquetas e inventário — guarda o sistema no aparelho para abrir mais rápido.
// A página principal sempre busca a versão mais nova quando há internet (e usa a guardada se não houver).
// O banco on-line (Supabase) nunca passa por aqui.
const VERSAO = 'amostras-v1';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icone-192.png', './icone-512.png', './icone-180.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  // componentes (Excel, Word, QR Code, câmera, conexão): versões fixas, podem vir direto do aparelho
  if (url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(caches.open(VERSAO).then(async c => {
      const salvo = await c.match(req); if (salvo) return salvo;
      const resp = await fetch(req); if (resp.ok) c.put(req, resp.clone()); return resp;
    }));
    return;
  }
  if (url.origin !== self.location.origin) return;
  // arquivos do próprio sistema: tenta a internet primeiro (pega atualizações), senão usa o guardado
  e.respondWith(fetch(req).then(resp => {
    if (resp.ok) caches.open(VERSAO).then(c => c.put(req, resp.clone()));
    return resp;
  }).catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
});
