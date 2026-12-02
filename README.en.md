[Español](README.md) · **English**

# Hernando Rey · Portfolio and blog

[![Deploy to Firebase Hosting](https://github.com/hrking31/hernandorey/actions/workflows/deploy.yml/badge.svg)](https://github.com/hrking31/hernandorey/actions/workflows/deploy.yml)

My personal site: a project portfolio, my résumé and a blog I write in **Obsidian** and publish with my own script, without a CMS.

**🌐 Live:** [hernandorey-31.web.app/en](https://hernandorey-31.web.app/en)

> Full Stack Developer · Electronics Engineer · React, Node.js and Firebase · IoT with ESP32

![Portfolio home page](docs/capturas/inicio.jpg)

## On mobile

<p align="center">
  <img src="docs/capturas/movil-inicio.jpeg" alt="Home page on mobile, dark mode" width="30%">
  <img src="docs/capturas/movil-proyectos.jpeg" alt="Projects on mobile, light mode" width="30%">
  <img src="docs/capturas/movil-blog.jpeg" alt="Blog on mobile, light mode" width="30%">
</p>

## Admin panel

What you can't see from the outside: all the content is edited from a private panel. Screenshots show the Spanish interface.

<details>
<summary><b>Show panel screenshots</b></summary>

![Admin panel menu](docs/capturas/panel-inicio.jpg)

| Technologies for the web and the PDF | Project order |
|---|---|
| ![Technology editor](docs/capturas/panel-tecnologias.jpg) | ![Project list](docs/capturas/panel-proyectos.jpg) |

</details>

---

## What's inside

- **Portfolio** with featured projects, category filters and links to demos, code and related articles.
- **Blog without a CMS:** articles are written in Obsidian and `npm run blog` turns them into web pages.
- **Admin panel** with Firebase Auth to edit the home page, projects and résumé, and upload screenshots and logos without touching code.
- **Two-step verification** (time-based code, TOTP) to protect the panel.
- **Spanish and English:** the interface is available in both languages; blog articles are written in Spanish.
- **Technologies managed from the panel:** each one is tagged for the page (daily use or worked with) and for the résumé (experience or learning), with its logo.
- **Fast loading:** data from the database is cached in the browser and shows up instantly on the next visit.
- **ATS-friendly PDF résumé:** generated in the browser from the panel (single column, selectable text) and published for download.
- Installable **PWA**, light and dark mode (follows the system preference) and responsive design.
- **Share previews** on LinkedIn and WhatsApp (Open Graph).
- **Scroll animations** without libraries: IntersectionObserver, View Transitions and CSS, respecting *reduced motion*.
- **Continuous deployment:** every push to `main` is linted, built and published by GitHub Actions; every pull request gets its own preview.

## Tech stack

| Area | Tools |
|---|---|
| Frontend | React 18, React Router 7, Vite 6, Tailwind CSS 4 |
| Languages and PDF | i18next, react-i18next, React PDF |
| Testing | Vitest |
| Backend as a service | Firebase: Firestore, Auth, Storage and Hosting |
| Blog | Obsidian, Markdown, react-markdown, remark-gfm, highlight.js |
| Tooling | Node.js (publishing script), sharp (image optimization), vite-plugin-pwa, ESLint |
| CI/CD | GitHub Actions, Firebase Hosting (production and preview channels) |

## Blog: from Obsidian to the web

I write in Obsidian, on my phone or PC (synced with Syncthing). When a note is ready, I add `publicar: true` and run `npm run blog`:

```mermaid
flowchart LR
  A[Obsidian note<br/>publicar: true] --> B[npm run blog]
  B --> C[Converts Obsidian syntax]
  B --> D[Optimizes images<br/>WebP, max. 1600 px]
  C --> E[src/content/blog/&lt;slug&gt;/index.md]
  D --> E
  B --> F[posts.json]
  E --> G[Article page]
  F --> H[Blog list]
```

The script ([`scripts/sync-blog.mjs`](scripts/sync-blog.mjs)) handles what a standard Markdown reader doesn't understand:

| Obsidian syntax | Result on the web |
|---|---|
| `![[photo.jpg]]` | Regular image, optimized to WebP |
| `![[diagram.canvas]]` | Its export as an image |
| `[[Other note\|alias]]` | Plain text |
| `> [!tip] Title` | Colored callout box with a title ([`remarkCallouts.js`](src/utils/remarkCallouts.js)) |

The vault is **read-only**: the script never writes to it, and only flagged notes are published.

### A blog that stays light as it grows

Each article is built into its own file (`articulo-[hash].js`) and downloaded only when opened. The PWA **doesn't precache them**: they are cached once someone reads them, and so are their images. The app weighs the same with 2 articles or 500 (see `workbox` in [`vite.config.js`](vite.config.js)).

## Publishing: from note to live site

Publishing an article requires no manual deployment: pushing the changes to GitHub is enough.

```mermaid
flowchart LR
  A[Obsidian<br/>publicar: true] --> B[npm run blog]
  B --> C[git commit + push<br/>to main]
  C --> D[GitHub Actions]
  D --> E[ESLint]
  E --> F[vite build]
  F --> G[Firebase Hosting<br/>hernandorey-31.web.app]
  C -. pull request .-> H[Temporary preview<br/>link in the PR]
```

The workflow lives in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

| Event | What happens |
|---|---|
| Push to `main` | Lint → build → publish to the live site |
| Pull request to `main` | Lint → build → Firebase preview channel, with the link commented on the PR |
| Two pushes in a row | The second cancels the first, so an old version is never published |

Fixing or removing an article works the same way: edit it (or remove `publicar: true`) in Obsidian, run `npm run blog` and push.

## Structure

```
.github/workflows/deploy.yml Lint, build and deploy to Firebase Hosting
scripts/sync-blog.mjs        Article publishing from Obsidian
src/
  Components/
    Admin/                   Panel: home, projects, images, technologies, résumé, security
    Projects/                Cards and public projects section
    Layout/                  Shared layout pieces
  content/                   Editable data and its cache
    blog/                    Generated articles (not edited by hand)
  hooks/                     Session, résumé data, home page, technologies, animations
  i18n/                      Spanish and English texts
  utils/                     remarkCallouts, card tilt, lists, Storage paths
  Views/                     Home, Hola, Projects, Blog, Article, Login, Panel
```

The panel, the login and the Markdown processor are loaded with `React.lazy`, so visitors only download what they see.

## Getting started

Requirements: **Node.js 22.12 or later** (versions 22, 24, or 26 and up) and a Firebase project.

```bash
git clone https://github.com/hrking31/hernandorey.git
cd hernandorey
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run blog` | Imports the Obsidian notes with `publicar: true` |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serves the built version |
| `npm run lint` | Lints the code with ESLint |
| `npm run test` | Runs the tests with Vitest |

Deployment: automatic with GitHub Actions on every push to `main` (see [Publishing](#publishing-from-note-to-live-site)). Manual deployment still works: `npm run build && firebase deploy`.

### Tests

Tests run locally with `npm run test`, limited to 3 parallel workers to avoid running out of memory. The deployment workflow lints and builds the code, but doesn't run them.

### Setting up automatic deployment (one time only)

In the GitHub repository, under *Settings → Secrets and variables → Actions*, create these secrets:

| Secret | Value |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT_HERNANDOREY_31` | Created by `firebase init hosting:github`: a service account with permission over Hosting only |
| `VITE_FIREBASE_API_KEY` … `VITE_FIREBASE_APP_ID` | The same six values as in `.env.local` |

### Environment variables

See [`.env.example`](.env.example). The Firebase web configuration isn't secret: security comes from the **Firestore and Storage rules**, which only allow the admin user to write.

---

<p align="center">
  <a href="https://hernandorey-31.web.app/en">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/firma-en-oscuro.svg">
      <img alt="Hernando Rey, Full Stack Developer and Electronics Engineer" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/firma-en-claro.svg" width="100%">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://hernandorey-31.web.app/en"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-portfolio-oscuro.svg"><img alt="Portfolio" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-portfolio-claro.svg" height="41"></picture></a>
  <a href="https://www.linkedin.com/in/hernandorey/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-linkedin-oscuro.svg"><img alt="LinkedIn" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-linkedin-claro.svg" height="41"></picture></a>
  <a href="https://github.com/hrking31"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-github-oscuro.svg"><img alt="GitHub" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-github-claro.svg" height="41"></picture></a>
  <a href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=hrking31@gmail.com"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-correo-oscuro.svg"><img alt="hrking31@gmail.com" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-correo-claro.svg" height="41"></picture></a>
</p>
