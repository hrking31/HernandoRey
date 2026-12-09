**Español** · [English](README.en.md)

# Hernando Rey · Portafolio y blog

[![Desplegar en Firebase Hosting](https://github.com/hrking31/HernandoRey/actions/workflows/deploy.yml/badge.svg)](https://github.com/hrking31/HernandoRey/actions/workflows/deploy.yml)

Mi sitio personal: portafolio de proyectos, CV y un blog que escribo en **Obsidian** y publico con un script propio, sin CMS.

**🌐 En vivo:** [hernandorey-31.web.app](https://hernandorey-31.web.app/)

> Desarrollador Full Stack · Ingeniero electrónico · React, Node.js y Firebase · IoT con ESP32

![Página de inicio del portafolio](docs/capturas/inicio.jpg)

## En el celular

<p align="center">
  <img src="docs/capturas/movil-inicio.jpeg" alt="Página de inicio en el celular, modo oscuro" width="30%">
  <img src="docs/capturas/movil-proyectos.jpeg" alt="Proyectos en el celular, modo claro" width="30%">
  <img src="docs/capturas/movil-blog.jpeg" alt="Blog en el celular, modo claro" width="30%">
</p>

## Panel de administración

Lo que no se ve desde fuera: todo el contenido se edita desde un panel privado.

<details>
<summary><b>Ver capturas del panel</b></summary>

![Menú del panel de administración](docs/capturas/panel-inicio.jpg)

| Tecnologías para la web y el PDF                               | Orden de los proyectos                                   |
| -------------------------------------------------------------- | -------------------------------------------------------- |
| ![Edición de tecnologías](docs/capturas/panel-tecnologias.jpg) | ![Lista de proyectos](docs/capturas/panel-proyectos.jpg) |

</details>

---

## Qué hay dentro

- **Portafolio** con proyectos destacados, filtros por categoría y enlaces a demo, código y artículos relacionados.
- **Blog sin CMS:** los artículos se escriben en Obsidian y `npm run blog` los convierte a páginas web.
- **Panel de administración** con Firebase Auth para editar la página de inicio, los proyectos y el CV, y subir capturas y logos sin tocar código.
- **Verificación en dos pasos** (código temporal, TOTP) para proteger el panel.
- **Español e inglés:** la interfaz está en los dos idiomas; los artículos del blog se escriben en español.
- **Tecnologías desde el panel:** cada una se marca para la página (uso a diario o he trabajado con) y para el CV (experiencia o en aprendizaje), con su logo.
- **Carga rápida:** lo que viene de la base de datos se guarda en el navegador y en la siguiente visita aparece al instante.
- **CV en PDF para ATS:** se genera en el navegador desde el panel (una columna, texto seleccionable) y se publica para descargarlo.
- **PWA** instalable, modo claro y oscuro (respeta la preferencia del sistema) y diseño adaptable.
- **Vista previa al compartir** en LinkedIn y WhatsApp (Open Graph).
- **Animaciones al hacer scroll** sin librerías: IntersectionObserver, View Transitions y CSS, respetando _reducir movimiento_.
- **Despliegue continuo:** cada push a `main` se revisa, compila y publica solo con GitHub Actions; cada pull request recibe su propia vista previa.

## Tecnologías

| Área                  | Herramientas                                                                               |
| --------------------- | ------------------------------------------------------------------------------------------ |
| Frontend              | React 18, React Router 7, Vite 6, Tailwind CSS 4                                           |
| Idiomas y PDF         | i18next, react-i18next, React PDF                                                          |
| Pruebas               | Vitest                                                                                     |
| Backend como servicio | Firebase: Firestore, Auth, Storage y Hosting                                               |
| Blog                  | Obsidian, Markdown, react-markdown, remark-gfm, highlight.js                               |
| Herramientas          | Node.js (script de publicación), sharp (optimización de imágenes), vite-plugin-pwa, ESLint |
| CI/CD                 | GitHub Actions, Firebase Hosting (producción y canales de vista previa)                    |

## Blog: de Obsidian a la web

Escribo en Obsidian, en el celular o en el PC (sincronizados con Syncthing). Cuando una nota está lista, le agrego `publicar: true` y ejecuto `npm run blog`:

```mermaid
flowchart LR
  A[Nota en Obsidian<br/>publicar: true] --> B[npm run blog]
  B --> C[Convierte la sintaxis de Obsidian]
  B --> D[Optimiza las imágenes<br/>WebP, máx. 1600 px]
  C --> E[src/content/blog/&lt;slug&gt;/index.md]
  D --> E
  B --> F[posts.json]
  E --> G[Página del artículo]
  F --> H[Lista del blog]
```

El script ([`scripts/sync-blog.mjs`](scripts/sync-blog.mjs)) resuelve lo que un lector de Markdown estándar no entiende:

| Sintaxis de Obsidian   | Resultado en la web                                                               |
| ---------------------- | --------------------------------------------------------------------------------- |
| `![[foto.jpg]]`        | Imagen normal, optimizada a WebP                                                  |
| `![[diagrama.canvas]]` | Su exportación como imagen                                                        |
| `[[Otra nota\|alias]]` | Texto plano                                                                       |
| `> [!tip] Título`      | Recuadro de color con título ([`remarkCallouts.js`](src/utils/remarkCallouts.js)) |

La bóveda solo se **lee**: el script nunca escribe en ella, y solo se publican las notas marcadas.

### Que el blog no pese aunque crezca

Cada artículo se compila en su propio archivo (`articulo-[hash].js`) y se descarga solo al abrirlo. La PWA **no los precarga**: los guarda en caché recién cuando alguien los lee, igual que las imágenes. Así la app pesa lo mismo con 2 artículos que con 500 (ver `workbox` en [`vite.config.js`](vite.config.js)).

## Publicación: de la nota al sitio en vivo

Publicar un artículo no requiere desplegar a mano: basta con subir los cambios a GitHub.

```mermaid
flowchart LR
  A[Obsidian<br/>publicar: true] --> B[npm run blog]
  B --> C[git commit + push<br/>a main]
  C --> D[GitHub Actions]
  D --> E[ESLint]
  E --> F[vite build]
  F --> G[Firebase Hosting<br/>hernandorey-31.web.app]
  C -. pull request .-> H[Vista previa temporal<br/>enlace en el PR]
```

El flujo está en [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

| Evento                | Qué pasa                                                                           |
| --------------------- | ---------------------------------------------------------------------------------- |
| Push a `main`         | Lint → build → publicación en el sitio real                                        |
| Pull request a `main` | Lint → build → canal de vista previa de Firebase, con el enlace comentado en el PR |
| Dos push seguidos     | El segundo cancela al primero, para no publicar una versión vieja                  |

Corregir o retirar un artículo es igual: se edita (o se quita `publicar: true`) en Obsidian, `npm run blog` y push.

## Estructura

```
.github/workflows/deploy.yml Lint, build y despliegue en Firebase Hosting
scripts/sync-blog.mjs        Publicación de artículos desde Obsidian
src/
  Components/
    Admin/                   Panel: inicio, proyectos, imágenes, tecnologías, CV, seguridad
    Projects/                Tarjetas y sección pública de proyectos
    Layout/                  Piezas de maquetación compartidas
  content/                   Datos editables y su caché
    blog/                    Artículos generados (no se editan a mano)
  hooks/                     Sesión, datos del CV, página de inicio, tecnologías, animaciones
  i18n/                      Textos en español e inglés
  utils/                     remarkCallouts, inclinación de tarjetas, listas, rutas de Storage
  Views/                     Inicio, Hola, Proyectos, Blog, Artículo, Login, Panel
```

El panel, el login y el procesador de Markdown se cargan con `React.lazy`, así los visitantes solo descargan lo que ven.

## Cómo ejecutarlo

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

Despliegue: automático con GitHub Actions al hacer push a `main` (ver [Publicación](#publicación-de-la-nota-al-sitio-en-vivo)). A mano sigue funcionando `npm run build && firebase deploy`.

### Pruebas

Las pruebas se ejecutan en el PC con `npm run test`, limitadas a 3 procesos en paralelo para no agotar la memoria. El flujo de publicación revisa y compila el código, pero no las ejecuta.

### Configurar el despliegue automático (una sola vez)

En el repositorio de GitHub, _Settings → Secrets and variables → Actions_, se crean estos secretos:

| Secreto                                          | Valor                                                                                                    |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `FIREBASE_SERVICE_ACCOUNT_HERNANDOREY_31`        | Lo crea solo `firebase init hosting:github`: una cuenta de servicio con permiso únicamente sobre Hosting |
| `VITE_FIREBASE_API_KEY` … `VITE_FIREBASE_APP_ID` | Los mismos seis valores de `.env.local`                                                                  |

### Variables de entorno

Ver [`.env.example`](.env.example). La configuración web de Firebase no es secreta: la seguridad la dan las **reglas de Firestore y Storage**, que solo permiten escribir al usuario administrador.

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
