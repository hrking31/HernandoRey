import React from "react";
import App from "./App.jsx";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import ThemeProviderWrapper from "./Theme/ThemeContext.jsx";
import "./i18n";
// Raleway se sirve desde el propio sitio (antes venía de Google Fonts).
import "@fontsource-variable/raleway/wght.css";
import "@fontsource-variable/raleway/wght-italic.css";
import "./index.css";
import { registerSW } from "virtual:pwa-register";
import { countSiteVisit } from "./content/visits";

// Registra el service worker de vite-plugin-pwa (en desarrollo y en producción).
registerSW({ immediate: true });
countSiteVisit();

console.log(
  "👋 Hola Soy tu amigo y colega en el mundo del código... Hernando Rey 🦁"
);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProviderWrapper>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ThemeProviderWrapper>
  </React.StrictMode>
);
