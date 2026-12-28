const cacheName = 'metro-reader-v1'
const home = new URL('./', self.registration.scope).href
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.add(home)
    await self.skipWaiting()
  })())
})
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.mode !== 'navigate' || new URL(request.url).pathname !== new URL(home).pathname) return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    try {
      const response = await fetch(home, {cache: 'no-store', signal: AbortSignal.timeout(6000)})
      if (!response.ok || !(await response.clone().text()).includes('metro-edition')) throw Error()
      await cache.put(home, response.clone())
      return response
    } catch {
      return (await cache.match(home)) || Response.error()
    }
  })())
})
