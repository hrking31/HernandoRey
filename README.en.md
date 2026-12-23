[Español](README.md) · **English**

<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo/logo-oscuro.svg">
    <img alt="Hernando Rey" src="docs/logo/logo-claro.svg" width="420">
  </picture>
</h1>

<p align="center">Portfolio, résumé and blog with its own admin panel</p>

<p align="center">
  <a href="https://hernandorey-31.web.app/en"><strong>Visit the site →</strong></a>
</p>

My personal site: a project portfolio, my résumé and a blog I write in **Obsidian** and publish with my own script, without a CMS. Full Stack Developer and Electronics Engineer: React, Node.js and Firebase, and IoT with ESP32.

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black" alt="React 18">
  <img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" alt="Vite 6">
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/Firebase-FFCA28?logo=firebase&logoColor=black" alt="Firebase">
  <img src="https://img.shields.io/badge/PWA-installable-5A0FC8?logo=pwa&logoColor=white" alt="Installable PWA">
</p>

[![Deploy to Firebase Hosting](https://github.com/hrking31/HernandoRey/actions/workflows/deploy.yml/badge.svg)](https://github.com/hrking31/HernandoRey/actions/workflows/deploy.yml)

## Screenshots

<p align="center">
  <img src="docs/capturas/inicio.jpg" alt="Portfolio home page, on a computer" width="100%">
</p>

<p align="center">
  <img src="docs/capturas/movil-proyectos.jpeg" alt="Projects on a phone, light mode" width="28%">
  &nbsp;&nbsp;
  <img src="docs/capturas/movil-blog.jpeg" alt="Blog on a phone, light mode" width="28%">
  &nbsp;&nbsp;
  <img src="docs/capturas/movil-tarjeta.jpeg" alt="Digital card on a phone, dark mode" width="28%">
</p>

<details>
<summary><b>Show admin panel screenshots</b></summary>

What you can't see from the outside: all the content is edited from a private panel. Screenshots show the Spanish interface.

<p align="center">
  <img src="docs/capturas/panel-inicio.jpg" alt="Admin panel menu" width="100%">
</p>

<p align="center">
  <img src="docs/capturas/panel-tecnologias.jpg" alt="Technology editor for the web and the PDF" width="100%">
</p>

<p align="center">
  <img src="docs/capturas/panel-proyectos.jpg" alt="Project list and its order" width="100%">
</p>

</details>

## Features

- **Portfolio** with featured projects, category filters and links to the sites, code and related articles.
- **Blog without a CMS:** articles are written in Obsidian and `npm run blog` turns them into web pages.
- **Admin panel** with Firebase Auth to edit the home page, projects and résumé, and upload screenshots and logos without touching code.
- **Two-step verification** (time-based code, TOTP) to protect the panel.
- **Spanish and English:** the interface is available in both languages; blog articles are written in Spanish.
- **Technologies managed from the panel:** each one is tagged for the page (daily use or worked with) and for the résumé (experience or learning), with its logo.
- **Fast loading:** data from the database is cached in the browser and shows up instantly on the next visit.
- **ATS-friendly PDF résumé:** generated in the browser from the panel (single column, selectable text) and published for download.
- Installable **PWA**, light and dark mode (follows the system preference) and responsive design.
- **Share previews** on LinkedIn and WhatsApp (Open Graph).
- **Digital card** for NFC and QR: saves the contact, works offline and is editable from the panel.
- **Scroll animations** without libraries: IntersectionObserver, View Transitions and CSS, respecting *reduced motion*.
- **Continuous deployment:** every push to `main` is linted, built and published by GitHub Actions; every pull request gets its own preview.

## Tech stack

| Area | Tools |
|---|---|
| Language | JavaScript                                       |
| Frontend | React 18, React Router 7, Vite 6, Tailwind CSS 4 |
| Languages and PDF | i18next, react-i18next, React PDF |
| Testing | Vitest |
| Backend as a service | Firebase: Firestore, Auth, Storage and Hosting |
| Blog | Obsidian, Markdown, react-markdown, remark-gfm, highlight.js |
| Tooling | Node.js (publishing script), sharp (image optimization), vite-plugin-pwa, ESLint |
| CI/CD | GitHub Actions, Firebase Hosting (production and preview channels) |

## How it works

1. I write the article in Obsidian and add `publicar: true`.
2. `npm run blog` converts it to standard Markdown and optimizes the images to WebP ([`scripts/sync-blog.mjs`](scripts/sync-blog.mjs)). The vault is read-only: the script never writes to it.
3. I push to `main`: GitHub Actions lints the code, builds it and publishes it to Firebase Hosting ([`deploy.yml`](.github/workflows/deploy.yml)). A pull request gets a temporary preview link.

## Getting started

Requirements: **Node.js 22.12 or later** (versions 22, 24, or 26 and up) and a Firebase project.

```bash
git clone https://github.com/hrking31/HernandoRey.git
cd HernandoRey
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

Deployment is automatic with GitHub Actions on every push to `main`. Manual deployment still works: `npm run build && firebase deploy`.

## Environment variables

See [`.env.example`](.env.example). The Firebase web configuration isn't secret: security comes from the **Firestore and Storage rules**, which only allow the admin user to write.

## Tests

Tests run locally with `npm run test`, limited to 3 parallel workers to avoid running out of memory. The deployment workflow lints and builds the code, but doesn't run them.

## License

The code is released under the [MIT](LICENSE) license. © 2026 Hernando Rey. The site's texts, articles and images are not covered by the license.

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
