/* Keeps a copy of each page that has been opened, so the academy works without internet.
   The network always comes first: an update is seen the next time the student is online. */
var C = "jibber-academy-v2";
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(C).then(function (c) { return c.addAll(["./", "platform.html", "game.html", "config.js", "codes.js", "manifest.webmanifest", "assets/academy.js", "assets/academy.css", "assets/check.js", "assets/site.js", "assets/site.css", "assets/figtree.woff2", "assets/bricolage.woff2", "assets/icon.svg", "assets/icon-180.png"]); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("jibber-academy-") === 0 && k !== C; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET" || r.headers.has("range") || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res.ok) { var copy = res.clone(); e.waitUntil(caches.open(C).then(function (c) { return c.put(r, copy); })); }
    return res;
  }).catch(function () {
    return caches.match(r, { ignoreSearch: true }).then(function (m) { return m || Response.error(); });
  }));
});
