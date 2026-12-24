// 오프라인 사용과 빠른 인식(여러 코어)을 위한 서비스워커. 이 폴더의 파일만 다룬다.
const V = 'babyeye-9', SHELL = ['./', 'app.css?v=9', 'data.js?v=9', 'words.js?v=9', 'check.js?v=9', 'app.js?v=9', 'detector.js?v=9', 'manifest.webmanifest', 'icon-192.png?v=9', 'privacy.html'];
const BIG = 'babyeye-model-1'; // 모델과 글꼴: 파일이 바뀔 때만 번호를 올린다
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('babyeye-') && x !== V && x !== BIG).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
const seal = r => { if (!r || r.type === 'opaque' || r.status === 0) return r; const h = new Headers(r.headers); h.set('Cross-Origin-Opener-Policy', 'same-origin'); h.set('Cross-Origin-Embedder-Policy', 'require-corp'); h.set('Cross-Origin-Resource-Policy', 'same-origin'); return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h }); };
async function big(req) {
  const c = await caches.open(BIG), hit = await c.match(req.url); if (hit) return hit;
  const r = await fetch(req); if (r.status === 200) c.put(req.url, r.clone()).catch(() => {}); return r;
}
async function shell(req) {
  const c = await caches.open(V), key = req.mode === 'navigate' && !req.url.includes('privacy') ? './' : req.url;
  try { const r = await fetch(req.url, { cache: 'no-cache' }); if (r.status === 200) c.put(key, r.clone()).catch(() => {}); return r; }
  catch (x) { const hit = await c.match(key); if (hit) return hit; throw x; }
}
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((u.pathname.includes('/vendor/') ? big(r) : shell(r)).then(seal));
});
