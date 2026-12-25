// 웹판 오프라인 저장: 인터넷이 되면 새 파일, 안 되면 저장본
const C = "scard-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("scard-") && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || e.request.headers.has("range")) return;
  const put = (r) => { if (r.status === 200) { const c = r.clone(); caches.open(C).then((k) => k.put(e.request, c)); } return r; };
  const big = /\.(webp|png|mp3|woff2)$/.test(u.pathname);
  e.respondWith(big ? caches.match(e.request).then((r) => r || fetch(e.request).then(put)) : fetch(e.request, { cache: "no-cache" }).then(put).catch(() => caches.match(e.request)));
});
