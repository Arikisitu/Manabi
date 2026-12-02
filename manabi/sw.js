self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil((async () => {
  const scope = "/yoututsu/manabi";
  const keys = await caches.keys();
  await Promise.all(keys.filter(key => key.startsWith("manabi-") && key.endsWith("-" + scope)).map(key => caches.delete(key)));
  await self.registration.unregister();
})()));
