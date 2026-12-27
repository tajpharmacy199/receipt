/* إيصال تاچ — service worker.
 * Only job: receive an image shared from WhatsApp (share_target), keep it for a moment,
 * then open the app so the page can hand it to the receipt screen. Nothing is sent anywhere from here. */
const SHARE_CACHE = 'taj-share-v1';
const SHARE_KEY = new URL('./shared-receipt', self.registration.scope).href;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method === 'POST' && url.pathname.endsWith('/share')) {
    event.respondWith((async () => {
      try {
        const form = await event.request.formData();
        const files = form.getAll('receipt').filter((f) => f && f.size);
        if (files.length) {
          const file = files[0];
          const cache = await caches.open(SHARE_CACHE);
          await cache.put(SHARE_KEY, new Response(file, {
            headers: {
              'content-type': file.type || 'image/jpeg',
              'x-file-name': encodeURIComponent(file.name || 'receipt.jpg')
            }
          }));
        }
      } catch (_) { /* the page will just open normally */ }
      return Response.redirect(new URL('./?shared=1', self.registration.scope).href, 303);
    })());
  }
});
