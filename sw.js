
const CACHE_NAME = "extensao-cache-v2";

const URLS_TO_CACHE = [
  "./",
  "./index.html",
  "./main.js",
  "./manifest.webmanifest",
  "https://unpkg.com/vue@3/dist/vue.global.prod.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./screenshots/desktop.png",
  "./screenshots/mobile.png"
];

// INSTALAÇÃO
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(URLS_TO_CACHE);
    })
  );

  self.skipWaiting();
});

// ATIVAÇÃO
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then(async (keys) => {
      await Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );

      await self.clients.claim();
    })
  );
});

// REQUISIÇÕES
self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // HTML: busca sempre a versão atualizada
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          return response;
        })
        .catch(async () => {
          return await caches.match("./index.html");
        })
    );

    return;
  }

  // Arquivos locais: tenta buscar atualização na rede
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          if (response.ok) {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(request, response.clone());
          }

          return response;
        })
        .catch(async () => {
          return await caches.match(request);
        })
    );

    return;
  }

  // Recursos externos: cache como alternativa offline
  event.respondWith(
    fetch(request)
      .then(async (response) => {
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }

        return response;
      })
      .catch(async () => {
        return await caches.match(request);
      })
  );
});
