import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      devOptions: {
        enabled: true,
      },
      workbox: {
        // Los artículos del blog NO se precargan: con muchos, cada visitante
        // nuevo bajaría megas que no va a leer. Se guardan en caché recién
        // cuando alguien abre uno (y así sigue funcionando sin internet).
        // Tampoco el generador de PDF del panel (react-pdf pesa ~1,2 MB): solo
        // lo usa el administrador, no tiene sentido que lo baje cada visitante.
        globIgnores: ["**/articulo-*.js", "**/react-pdf*.js", "**/CvDocument-*.js", "**/og-image.*", "tarjeta/**", "tarjeta-sw.js"],
        // La tarjeta (/tarjeta) es una página aparte: la app instalada no debe
        // responder esa dirección con el portafolio.
        navigateFallbackDenylist: [/^\/tarjeta/],
        runtimeCaching: [
          {
            // Se guarda la primera vez que el administrador genera un PDF y se
            // queda hasta que una versión nueva (otro hash en el nombre) la
            // reemplace; maxEntries borra las versiones viejas.
            urlPattern: ({ url }) => /\/assets\/(react-pdf|CvDocument)[^/]*\.js$/.test(url.pathname),
            handler: "CacheFirst",
            options: {
              cacheName: "generador-pdf",
              expiration: { maxEntries: 6 },
            },
          },
          {
            urlPattern: ({ url }) => /\/assets\/articulo-[^/]+\.js$/.test(url.pathname),
            handler: "CacheFirst",
            options: {
              cacheName: "articulos",
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 90 },
            },
          },
          {
            // Imágenes de artículos y proyectos del propio sitio (con hash en
            // el nombre, así que nunca cambian): se guardan al verlas.
            urlPattern: ({ request, url }) =>
              request.destination === "image" && url.pathname.startsWith("/assets/"),
            handler: "CacheFirst",
            options: {
              cacheName: "imagenes",
              expiration: { maxEntries: 150, maxAgeSeconds: 60 * 60 * 24 * 90 },
            },
          },
        ],
      },
      manifest: {
        id: "/",
        name: "Hernando Rey",
        short_name: "HRey",
        description:
          "Hola, soy Hernando Rey. Código que transforma las ideas en realidad",
        start_url: "/",
        display: "standalone",
        // Fondo de la pantalla que Android muestra al abrir la app: el mismo
        // naranja del león, para que no se note el borde del ícono.
        background_color: "#E55112",
        theme_color: "#e7562e",
        icons: [
          {
            src: "/web-app-manifest-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/web-app-manifest-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            // Versión con margen: Android recorta el ícono en círculo o gota.
            src: "/web-app-manifest-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      // en.html es la misma app con título y vista previa en inglés (ver firebase.json).
      input: {
        main: fileURLToPath(new URL("./index.html", import.meta.url)),
        en: fileURLToPath(new URL("./en.html", import.meta.url)),
      },
      output: {
        // Cada artículo del blog sale en su propio archivo articulo-xxxx.js,
        // para distinguirlo del código de la app (ver workbox.globIgnores).
        chunkFileNames(chunk) {
          const esArticulo = chunk.moduleIds.some(
            (id) => id.includes("/src/content/blog/") && id.includes(".md")
          );
          return esArticulo ? "assets/articulo-[hash].js" : "assets/[name]-[hash].js";
        },
        manualChunks(id) {
          // Storage queda fuera: solo lo usa el panel, que se carga aparte.
          if (
            id.includes("node_modules") &&
            id.includes("firebase") &&
            !id.includes("storage")
          ) {
            return "firebase";
          }
        },
      },
    },
  },
});
