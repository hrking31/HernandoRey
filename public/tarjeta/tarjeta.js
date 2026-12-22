const ENLACE = "https://hernandorey-31.web.app/tarjeta";

const TEXTOS = {
  es: {
    hi: "Hola, soy",
    role: "Desarrollador Full Stack",
    sub: "Ingeniero electrónico · React, Node.js y Firebase · IA · IoT con ESP32",
    avail: "Disponible · remoto, Barranquilla o reubicación",
    save: "Guardar contacto",
    saveHint: "Se agrega a tus contactos con nombre, celular, correo y enlaces.",
    call: "Llamar",
    waSub: "Escríbeme",
    mail: "Correo",
    port: "Portafolio",
    portSub: "Mis proyectos",
    shT: "Pásale mi tarjeta a alguien",
    shP: "Que escanee este código con la cámara, o envíale el enlace.",
    copy: "Copiar enlace",
    share: "Compartir",
    copied: "Enlace copiado.",
    waText: "Hola Hernando, vi tu tarjeta digital.",
  },
  en: {
    hi: "Hi, I'm",
    role: "Full Stack Developer",
    sub: "Electronics engineer · React, Node.js & Firebase · AI · IoT with ESP32",
    avail: "Available · remote, Barranquilla or relocation",
    save: "Save contact",
    saveHint: "Adds me to your contacts with name, phone, email and links.",
    call: "Call",
    waSub: "Message me",
    mail: "Email",
    port: "Portfolio",
    portSub: "My projects",
    shT: "Pass my card along",
    shP: "Have them scan this code with the camera, or send the link.",
    copy: "Copy link",
    share: "Share",
    copied: "Link copied.",
    waText: "Hi Hernando, I saw your digital card.",
  },
};

const $ = (id) => document.getElementById(id);
let idioma = navigator.language.toLowerCase().startsWith("es") ? "es" : "en";

function aplicarIdioma() {
  const ingles = idioma === "en";
  document.documentElement.lang = idioma;
  document.querySelectorAll("[data-t]").forEach((el) => {
    el.textContent = TEXTOS[idioma][el.dataset.t];
  });
  $("lang").textContent = ingles ? "ES" : "EN";
  $("lang").setAttribute("aria-label", ingles ? "Cambiar a español" : "Switch to English");
  $("save").href = ingles ? "/tarjeta/hernando-rey-en.vcf" : "/tarjeta/hernando-rey.vcf";
  $("port").href = ingles ? "https://hernandorey-31.web.app/en" : "https://hernandorey-31.web.app/";
  $("wa").href = "https://wa.me/573028446805?text=" + encodeURIComponent(TEXTOS[idioma].waText);
  $("toast").textContent = "";
}

$("lang").addEventListener("click", () => {
  idioma = idioma === "es" ? "en" : "es";
  aplicarIdioma();
});

$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(ENLACE);
    $("toast").textContent = TEXTOS[idioma].copied;
  } catch {
    // Si el navegador no deja copiar, se muestra el enlace para copiarlo a mano.
    $("toast").textContent = ENLACE;
  }
});

if (navigator.share) {
  $("share").hidden = false;
  $("share").addEventListener("click", () => {
    // Cancelar el menú de compartir lanza un error que no hay que mostrar.
    navigator.share({ title: "Hernando Rey", url: ENLACE }).catch(() => {});
  });
}

aplicarIdioma();

// Cargo, descripción y disponibilidad se editan desde el panel. Si la base de
// datos no responde, quedan los últimos leídos en este celular o los de arriba.
const BASE = "projects/hernandorey-31/databases/(default)/documents";
const API = "https://firestore.googleapis.com/v1/";
const COPIA = "tarjetaTextos";

function usarTextos(documento) {
  for (const lengua of ["es", "en"]) {
    const campos = documento?.fields?.[lengua]?.mapValue?.fields;
    for (const clave of ["role", "sub", "avail"]) {
      const valor = campos?.[clave]?.stringValue;
      if (valor) TEXTOS[lengua][clave] = valor;
    }
  }
  aplicarIdioma();
}

try {
  usarTextos(JSON.parse(localStorage.getItem(COPIA)));
} catch {
  // Sin copia guardada.
}

fetch(API + BASE + "/config/tarjeta")
  .then((respuesta) => (respuesta.ok ? respuesta.json() : null))
  .then((documento) => {
    if (!documento) return;
    usarTextos(documento);
    localStorage.setItem(COPIA, JSON.stringify(documento));
  })
  .catch(() => {});

// Contador de visitas: suma 1 según cómo llegó (tarjeta NFC, QR o enlace). No
// guarda nada del visitante. Cuenta una vez por pestaña y no cuenta en el PC.
function contarVisita() {
  if (["localhost", "127.0.0.1"].includes(location.hostname)) return;
  if (sessionStorage.getItem("visitaContada")) return;
  sessionStorage.setItem("visitaContada", "1");
  const origen = new URLSearchParams(location.search).get("v");
  const id = origen === "nfc" || origen === "qr" ? origen : "enlace";
  fetch(API + BASE + ":commit", {
    method: "POST",
    body: JSON.stringify({
      writes: [
        {
          transform: {
            document: BASE + "/visitas/" + id,
            fieldTransforms: [{ fieldPath: "total", increment: { integerValue: "1" } }],
          },
        },
      ],
    }),
  }).catch(() => {});
}
contarVisita();

// Copia propia para abrir la tarjeta sin internet (tarjeta-sw.js).
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/tarjeta-sw.js", { scope: "/tarjeta" }).catch(() => {});
}
