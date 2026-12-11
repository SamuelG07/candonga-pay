self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Chrome exige respondWith para considerar o SW válido para instalação.
  // Pass-through: busca da rede; se falhar, resposta vazia.
  event.respondWith(
    fetch(event.request).catch(
      () => new Response('', { status: 503, statusText: 'Offline' }),
    ),
  );
});
