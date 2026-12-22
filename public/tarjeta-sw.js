// Copia de la tarjeta (/tarjeta) para abrirla sin internet. Es independiente de
// la app del portafolio. Con internet siempre se usa la versión más reciente.
const CACHE = "tarjeta-v1";
const PAGINA = "/tarjeta/index.html";
const ARCHIVOS = [
  PAGINA,
  "/tarjeta/tarjeta.css",
  "/tarjeta/tarjeta.js",
  "/tarjeta/raleway.woff2",
  "/tarjeta/leon.svg",
  "/tarjeta/foto.webp",
  "/tarjeta/qr.svg",
  "/tarjeta/hernando-rey.vcf",
  "/tarjeta/hernando-rey-en.vcf",
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ARCHIVOS)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  // /tarjeta, /tarjeta/ y /tarjeta?v=nfc son la misma página.
  const clave = request.mode === "navigate" ? PAGINA : url.pathname;
  if (!ARCHIVOS.includes(clave)) return;

  event.respondWith(
    fetch(request)
      .then((respuesta) => {
        if (respuesta.ok && !respuesta.redirected) {
          const copia = respuesta.clone();
          caches.open(CACHE).then((cache) => cache.put(clave, copia));
        }
        return respuesta;
      })
      .catch(() => caches.match(clave))
  );
});
