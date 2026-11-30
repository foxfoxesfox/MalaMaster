// Offline play: after one visit the whole game (page, code, 3D stall, fonts) works without signal.
// Built assets have hashed names and never change, so they're served from the cache first; the page itself
// is fetched fresh when online, so a new deploy shows up on the next visit. Leaderboard calls go to Supabase
// on another origin and are never cached.
const CACHE = 'malamaster-v1'

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/', '/manifest.webmanifest', '/favicon.svg'])))
  self.skipWaiting()
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return

  // the page: network first, so deploys arrive; the cached copy when offline
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put('/', copy))
          return res
        })
        .catch(() => caches.match('/')),
    )
    return
  }

  // everything else (hashed JS/CSS, fonts, icons): cache first, filled as it's first used
  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone()
            caches.open(CACHE).then((c) => c.put(req, copy))
          }
          return res
        }),
    ),
  )
})

// The page tells us what it has already loaded (including the 3D stall, which loads after the page and so
// before this worker was in control on the first visit), so offline works from the very next launch.
self.addEventListener('message', (e) => {
  if (!Array.isArray(e.data?.cache)) return
  const urls = e.data.cache.filter((u) => new URL(u).origin === self.location.origin)
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(urls.map((u) => c.match(u).then((hit) => hit || c.add(u).catch(() => {}))))))
})
