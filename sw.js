/* Lấy bản mới trên mạng trước; mất mạng hoặc mạng quá chậm thì dùng bản đã lưu. */
const CACHE = 'smart-workshop-v1', FILES = ['./', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
// Chỉ dọn kho của chính ứng dụng này: các trang khác cùng tên miền có kho riêng
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('smart-workshop-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), saved = await c.match(key);
    const net = fetch(e.request).then((r) => { if (r.ok) e.waitUntil(c.put(key, r.clone())); return r; });
    if (!saved) return net;
    return Promise.race([net.then((r) => (r.ok ? r : saved)).catch(() => saved), new Promise((r) => setTimeout(() => r(saved), 4000))]);
  })());
});
