// 앱 파일을 기기에 보관해 인터넷 없이도 열리게 합니다.
// 앱을 고쳐 올릴 때는 아래 버전 숫자를 하나 올려 주세요.
const CACHE = "photo-app-v1";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./pdf.min.js", "./pdf.worker.min.js", "./pdf-lib.min.js", "./dxf_template.dxf", "./digits.json", "./hwpx_kit.json", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./icons/icon-180.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("photo-app-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// 화면(index.html)은 인터넷이 되면 늘 새 것을 먼저 받고, 안 되면 보관본을 씁니다.
// 나머지 파일은 보관본을 먼저 보여주고 뒤에서 새 버전으로 바꿔 둡니다.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  const u = new URL(e.request.url), doc = e.request.mode === "navigate" || u.pathname.endsWith("/") || u.pathname.endsWith(".html");
  if (doc) {
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c2 = r.clone(); caches.open(CACHE).then(c => c.put(e.request, c2)); } return r; })
      .catch(() => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }).then(h => h || c.match("./index.html")))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
