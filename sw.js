/* ERP Vat tu MEP - service worker: mo trang tu bo nho dem (nhanh), tai ban moi o nen.
   Chi luu trang web (index.html) va supabase.js cung domain; KHONG luu du lieu Supabase / OneDrive. */
var CACHE = "tt-erp-shell-v1";

self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil((async function () {
    var keys = await caches.keys();
    await Promise.all(keys.filter(function (k) { return k.indexOf("tt-erp-shell-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    await self.clients.claim();
  })());
});

function shellKey(req) {
  var u = new URL(req.url);
  if (u.origin !== self.location.origin) return null;
  var base = new URL("./", self.registration.scope).pathname;
  if (req.mode === "navigate" && (u.pathname === base || u.pathname === base + "index.html")) return base;
  if (u.pathname === base + "supabase.js") return u.pathname;
  return null;
}

async function notify(msg) {
  var cs = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  cs.forEach(function (c) { c.postMessage(msg); });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var key = shellKey(req);
  if (!key) return;
  e.respondWith((async function () {
    var cache = await caches.open(CACHE);
    var cached = await cache.match(key);
    var net = fetch(key, { cache: "no-cache", credentials: "same-origin" }).then(async function (res) {
      if (res && res.ok) {
        var old = cached ? (cached.headers.get("etag") || "") + "|" + (cached.headers.get("last-modified") || "") : null;
        var neu = (res.headers.get("etag") || "") + "|" + (res.headers.get("last-modified") || "");
        await cache.put(key, res.clone());
        if (cached && old !== neu && req.mode === "navigate") notify({ t: "tt-update" });
      }
      return res;
    }).catch(function () { return null; });
    if (cached) { e.waitUntil(net); return cached; }
    var r = await net;
    return r || new Response("Khong tai duoc trang - kiem tra ket noi mang.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } });
  })());
});
