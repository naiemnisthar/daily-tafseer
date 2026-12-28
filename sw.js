/* Offline support.
   Raise SHELL when fonts or icons change, and DATA when any file in data/ changes. */
const SHELL = "tafseer-shell-3";
const DATA = "tafseer-data-1";
const SHELL_FILES = ["./", "manifest.webmanifest", "fonts/fonts.css",
  "fonts/amiri-quran-arabic-400-normal.woff2", "fonts/amiri-arabic-400-normal.woff2",
  "fonts/nunito-latin-500-normal.woff2", "fonts/nunito-latin-700-normal.woff2", "fonts/nunito-latin-800-normal.woff2",
  "fonts/noto-sans-malayalam-malayalam-400-normal.woff2", "fonts/noto-sans-malayalam-malayalam-600-normal.woff2", "fonts/noto-sans-malayalam-malayalam-700-normal.woff2",
  "icons/icon-192.png"];
const SURAHS = Array.from({ length: 114 }, (_, i) => new URL("data/" + (i + 1) + ".json", self.registration.scope).href);

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("tafseer-") && k !== SHELL && k !== DATA).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  /* The page: newest version when online, saved copy when offline or slow */
  if (e.request.mode === "navigate") return e.respondWith(page(e.request));
  /* Everything else: saved copy first */
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(async res => {
    if (res.ok && SURAHS.includes(url.href)) await (await caches.open(DATA)).put(url.href, res.clone());
    return res;
  })));
});
async function page(req){
  const c = await caches.open(SHELL), saved = await c.match("./");
  const net = fetch(req).then(async res => { if (res.ok) await c.put("./", res.clone()); return res; });
  if (!saved) return net;
  net.catch(() => {});
  return Promise.race([net, new Promise((_, no) => setTimeout(no, 3000))]).then(r => r.ok ? r : saved).catch(() => saved);
}

/* The page asks for every surah to be saved, and is told how far it has got */
let saving = null;
self.addEventListener("message", e => {
  if (e.data !== "save-all") return;
  e.waitUntil(saving ??= saveAll().finally(() => { saving = null; }));
});
async function saveAll(){
  const c = await caches.open(DATA);
  const have = new Set((await c.keys()).map(r => r.url));
  const todo = SURAHS.filter(u => !have.has(u));
  let done = SURAHS.length - todo.length, failed = false;
  const tell = async () => { for (const w of await self.clients.matchAll()) w.postMessage({ saved: done, total: SURAHS.length, failed }); };
  await tell();
  const worker = async () => {
    while (todo.length && !failed) {
      const u = todo.shift();
      try { const r = await fetch(u); if (!r.ok) throw 0; await c.put(u, r); done++; } catch (x) { failed = true; }
      await tell();
    }
  };
  await Promise.all([worker(), worker(), worker()]);
}
