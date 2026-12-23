**Español** · [English](README.en.md)

<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo/logo-oscuro.svg">
    <img alt="Hernando Rey" src="docs/logo/logo-claro.svg" width="420">
  </picture>
</h1>

<p align="center">Portafolio, CV y blog con un panel de administración propio</p>

<p align="center">
  <a href="https://hernandorey-31.web.app/"><strong>Visitar el sitio →</strong></a>
</p>

Mi sitio personal: portafolio de proyectos, CV y un blog que escribo en **Obsidian** y publico con un script propio, sin CMS. Desarrollador Full Stack e ingeniero electrónico: React, Node.js y Firebase, e IoT con ESP32.

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black" alt="React 18">
  <img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" alt="Vite 6">
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/Firebase-FFCA28?logo=firebase&logoColor=black" alt="Firebase">
  <img src="https://img.shields.io/badge/PWA-instalable-5A0FC8?logo=pwa&logoColor=white" alt="PWA instalable">
</p>

[![Desplegar en Firebase Hosting](https://github.com/hrking31/HernandoRey/actions/workflows/deploy.yml/badge.svg)](https://github.com/hrking31/HernandoRey/actions/workflows/deploy.yml)

## Capturas

<p align="center">
  <img src="docs/capturas/inicio.jpg" alt="Página de inicio del portafolio, en un computador" width="100%">
</p>

<p align="center">
  <img src="docs/capturas/movil-proyectos.jpeg" alt="Proyectos en un celular, modo claro" width="28%">
  &nbsp;&nbsp;
  <img src="docs/capturas/movil-blog.jpeg" alt="Blog en un celular, modo claro" width="28%">
  &nbsp;&nbsp;
  <img src="docs/capturas/movil-tarjeta.jpeg" alt="Tarjeta digital en un celular, modo oscuro" width="28%">
</p>

<details>
<summary><b>Ver capturas del panel de administración</b></summary>

Lo que no se ve desde fuera: todo el contenido se edita desde un panel privado.

<p align="center">
  <img src="docs/capturas/panel-inicio.jpg" alt="Menú del panel de administración" width="100%">
</p>

<p align="center">
  <img src="docs/capturas/panel-tecnologias.jpg" alt="Edición de las tecnologías para la web y el PDF" width="100%">
</p>

<p align="center">
  <img src="docs/capturas/panel-proyectos.jpg" alt="Lista de proyectos y su orden" width="100%">
</p>

</details>

## Funciones

- **Portafolio** con proyectos destacados, filtros por categoría y enlaces al sitio, código y artículos relacionados.
- **Blog sin CMS:** los artículos se escriben en Obsidian y `npm run blog` los convierte a páginas web.
- **Panel de administración** con Firebase Auth para editar la página de inicio, los proyectos y el CV, y subir capturas y logos sin tocar código.
- **Verificación en dos pasos** (código temporal, TOTP) para proteger el panel.
- **Español e inglés:** la interfaz está en los dos idiomas; los artículos del blog se escriben en español.
- **Tecnologías desde el panel:** cada una se marca para la página (uso a diario o he trabajado con) y para el CV (experiencia o en aprendizaje), con su logo.
- **Carga rápida:** lo que viene de la base de datos se guarda en el navegador y en la siguiente visita aparece al instante.
- **CV en PDF para ATS:** se genera en el navegador desde el panel (una columna, texto seleccionable) y se publica para descargarlo.
- **PWA** instalable, modo claro y oscuro (respeta la preferencia del sistema) y diseño adaptable.
- **Vista previa al compartir** en LinkedIn y WhatsApp (Open Graph).
- **Tarjeta digital** para NFC y QR: guarda el contacto, funciona sin internet y se edita desde el panel.
- **Animaciones al hacer scroll** sin librerías: IntersectionObserver, View Transitions y CSS, respetando _reducir movimiento_.
- **Despliegue continuo:** cada push a `main` se revisa, compila y publica solo con GitHub Actions; cada pull request recibe su propia vista previa.

## Tecnologías

| Área                  | Herramientas                                                                               |
| --------------------- | ------------------------------------------------------------------------------------------ |
| Lenguaje              | JavaScript                                                                                 |
| Frontend              | React 18, React Router 7, Vite 6, Tailwind CSS 4                                           |
| Idiomas y PDF         | i18next, react-i18next, React PDF                                                          |
| Pruebas               | Vitest                                                                                     |
| Backend como servicio | Firebase: Firestore, Auth, Storage y Hosting                                               |
| Blog                  | Obsidian, Markdown, react-markdown, remark-gfm, highlight.js                               |
| Herramientas          | Node.js (script de publicación), sharp (optimización de imágenes), vite-plugin-pwa, ESLint |
| CI/CD                 | GitHub Actions, Firebase Hosting (producción y canales de vista previa)                    |

## Cómo funciona

1. Escribo el artículo en Obsidian y le agrego `publicar: true`.
2. `npm run blog` lo convierte a Markdown estándar y optimiza las imágenes a WebP ([`scripts/sync-blog.mjs`](scripts/sync-blog.mjs)). La bóveda solo se lee, nunca se escribe en ella.
3. Hago push a `main`: GitHub Actions revisa el código, lo compila y lo publica en Firebase Hosting ([`deploy.yml`](.github/workflows/deploy.yml)). Un pull request recibe un enlace de vista previa temporal.

## Probar en local

Requisitos: **Node.js 22.12 o superior** (versiones 22, 24 o 26 en adelante) y un proyecto de Firebase.

```bash
git clone https://github.com/hrking31/HernandoRey.git
cd HernandoRey
npm install
cp .env.example .env.local   # y completa los valores
npm run dev
```

| Comando           | Qué hace                                        |
| ----------------- | ----------------------------------------------- |
| `npm run dev`     | Servidor de desarrollo                          |
| `npm run blog`    | Trae de Obsidian las notas con `publicar: true` |
| `npm run build`   | Compila para producción en `dist/`              |
| `npm run preview` | Sirve la versión compilada                      |
| `npm run lint`    | Revisa el código con ESLint                     |
| `npm run test`    | Ejecuta las pruebas con Vitest                  |

El despliegue es automático con GitHub Actions al hacer push a `main`. A mano sigue funcionando `npm run build && firebase deploy`.

## Variables de entorno

Ver [`.env.example`](.env.example). La configuración web de Firebase no es secreta: la seguridad la dan las **reglas de Firestore y Storage**, que solo permiten escribir al usuario administrador.

## Pruebas

Las pruebas se ejecutan en el PC con `npm run test`, limitadas a 3 procesos en paralelo para no agotar la memoria. El flujo de publicación revisa y compila el código, pero no las ejecuta.

## Licencia

El código se publica bajo la licencia [MIT](LICENSE). © 2026 Hernando Rey. Los textos, artículos e imágenes del sitio no están cubiertos por la licencia.

---

<p align="center">
  <a href="https://hernandorey-31.web.app/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/firma-es-oscuro.svg">
      <img alt="Hernando Rey, Desarrollador Full Stack e Ingeniero Electrónico" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/firma-es-claro.svg" width="100%">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://hernandorey-31.web.app/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-portafolio-oscuro.svg"><img alt="Portafolio" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-portafolio-claro.svg" height="41"></picture></a>
  <a href="https://www.linkedin.com/in/hernandorey/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-linkedin-oscuro.svg"><img alt="LinkedIn" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-linkedin-claro.svg" height="41"></picture></a>
  <a href="https://github.com/hrking31"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-github-oscuro.svg"><img alt="GitHub" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-github-claro.svg" height="41"></picture></a>
  <a href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=hrking31@gmail.com"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-correo-oscuro.svg"><img alt="hrking31@gmail.com" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-correo-claro.svg" height="41"></picture></a>
</p>
