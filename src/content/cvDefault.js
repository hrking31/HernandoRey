// Contenido del CV (español e inglés). Es la fuente única de datos: la página
// Sobre mí lo lee desde aquí. Más adelante el panel podrá guardar una versión
// en Firestore (config/cvData); esta copia queda como respaldo por defecto.
// Estructura: { common, es, en }  (common = datos iguales en ambos idiomas)
const common = {
  firstName: "HERNANDO",
  lastName: "REY",
  city: "Barranquilla",
  country: "Colombia",
  phone: "+573028446805",
  email: "hrking31@gmail.com",
  links: [
    { label: "Portfolio", link: "https://hernandorey-31.web.app/" },
    { label: "GitHub", link: "https://github.com/hrking31" },
    { label: "LinkedIn", link: "https://www.linkedin.com/in/hernandorey/" },
  ],
};

const langs = {
  es: {
    ui: {
      about: "Perfil",
      experience: "Experiencia",
      projects: "Proyectos destacados",
      education: "Educación",
      links: "Enlaces",
      skills: "Habilidades",
      languages: "Idiomas",
    },
    jobTitle: "Desarrollador Full Stack · Ingeniero Electrónico",
    professionalSummary:
      "Ingeniero electrónico y desarrollador full stack formado en el bootcamp Henry (2023). Construyo aplicaciones web con React y Firebase (Cloud Functions) y sistemas IoT con ESP32, ESPHome y Home Assistant. Desde 2024 entrego software en producción para clientes reales: tienda en línea, cotizaciones, facturación y monitoreo remoto de equipos. Busco un puesto de desarrollador web o full stack. Disponible en remoto, presencial en Barranquilla o con reubicación.",
    education: [
      {
        degree: "Bootcamp Full Stack Web Development",
        school: "Henry",
        graduationDate: "2023",
      },
      {
        degree: "Ingeniería Electrónica",
        school: "Politécnico de la Costa Atlántica",
        graduationDate: "2015",
      },
    ],
    skills: [
      "Frontend: React, JavaScript, Redux Toolkit, Vite, Tailwind CSS, Material UI, PWA",
      "Backend y datos: Node.js, Firebase, Cloud Functions, Cloudflare Workers, APIs REST",
      "Pruebas y herramientas: Vitest, Git",
      "IoT y electrónica: ESP32, ESP8266, ESPHome, Home Assistant, Zigbee2MQTT, MQTT, Thread",
      "Nociones (en aprendizaje): Express, PostgreSQL, MySQL, MongoDB, Sequelize, Docker",
    ],
    languages: ["Español: nativo", "Inglés: básico (A2)"],
    employmentHistory: [
      {
        jobTitle: "Desarrollador Full Stack Freelance",
        employer: "Clientes independientes",
        city: "Barranquilla",
        startDate: "2024",
        endDate: "Actualidad",
        achievements: [
          "Ferrequipos De La Costa: tienda en línea con modo kiosco, catálogo con CRUD completo, cotizaciones y estados de cuenta en PDF con membrete, y control de cuentas por cobrar. Lógica de servidor con Cloud Functions y pruebas con Vitest.",
          "VoxDei: sistema web para iglesias que proyecta versículos, sermones, anuncios, imágenes y mensajes en pantalla, con panel de control y permisos por rol.",
          "Alarma ITX: monitoreo remoto con 8 sensores ESP32 con firmware propio, estado de los equipos en tiempo real con gráficas y alertas por Telegram.",
        ],
      },
    ],
    projects: [
      {
        name: "DemoBolsa",
        description:
          "Integración con la API REST de Twelve Data mediante un proxy propio en Cloudflare Workers: caché, control de límite de peticiones, manejo de errores y 66 pruebas automatizadas.",
      },
      {
        name: "Mi-negocio.com",
        description:
          "Demo pública de Ferrequipos con datos ficticios, en un proyecto Firebase separado que protege los datos reales del cliente.",
      },
      {
        name: "Casa inteligente",
        description:
          "13 dispositivos ESP32 y ESP8266 con ESPHome (lectores RFID, monitoreo de energía, pantalla táctil, red Thread) integrados en Home Assistant con Zigbee2MQTT, Google Assistant y alertas por Telegram.",
      },
    ],
  },
  en: {
    ui: {
      about: "About Me",
      experience: "Work Experience",
      projects: "Selected Projects",
      education: "Education",
      links: "Links",
      skills: "Skills",
      languages: "Languages",
    },
    jobTitle: "Full Stack Developer · Electronics Engineer",
    professionalSummary:
      "Electronics engineer and full stack developer trained at the Henry bootcamp (2023). I build web apps with React and Firebase (Cloud Functions) and IoT systems with ESP32, ESPHome and Home Assistant. Since 2024 I ship production software for real clients: an online store, quotes, billing and remote equipment monitoring. I am looking for a web or full stack developer role. Available remotely, on-site in Barranquilla, or relocating.",
    education: [
      {
        degree: "Full Stack Web Development Bootcamp",
        school: "Henry",
        graduationDate: "2023",
      },
      {
        degree: "Electronics Engineering",
        school: "Politécnico de la Costa Atlántica",
        graduationDate: "2015",
      },
    ],
    skills: [
      "Frontend: React, JavaScript, Redux Toolkit, Vite, Tailwind CSS, Material UI, PWA",
      "Backend and data: Node.js, Firebase, Cloud Functions, Cloudflare Workers, REST APIs",
      "Testing and tools: Vitest, Git",
      "IoT and electronics: ESP32, ESP8266, ESPHome, Home Assistant, Zigbee2MQTT, MQTT, Thread",
      "Familiar (learning): Express, PostgreSQL, MySQL, MongoDB, Sequelize, Docker",
    ],
    languages: ["Spanish: native", "English: basic (A2)"],
    employmentHistory: [
      {
        jobTitle: "Freelance Full Stack Developer",
        employer: "Independent clients",
        city: "Barranquilla",
        startDate: "2024",
        endDate: "Present",
        achievements: [
          "Ferrequipos De La Costa: online store with kiosk mode, product catalog with full CRUD, quotes and billing statements as letterhead PDFs, and accounts receivable tracking. Server-side logic with Cloud Functions and tests with Vitest.",
          "VoxDei: web app for churches that projects Bible verses, sermons, announcements, images and scrolling messages on a screen, run from a control panel with role-based permissions.",
          "Alarma ITX: remote monitoring with 8 ESP32 sensors running custom firmware, real-time equipment status with charts and Telegram alerts.",
        ],
      },
    ],
    projects: [
      {
        name: "DemoBolsa",
        description:
          "Twelve Data REST API integration through my own Cloudflare Workers proxy: caching, rate-limit control, error handling and 66 automated tests.",
      },
      {
        name: "Mi-negocio.com",
        description:
          "Public demo of Ferrequipos with fictional data, in a separate Firebase project that keeps the client's real data untouched.",
      },
      {
        name: "Smart home",
        description:
          "13 ESP32 and ESP8266 devices built with ESPHome (RFID readers, energy monitoring, touch screen, Thread network) integrated into Home Assistant with Zigbee2MQTT, Google Assistant and Telegram alerts.",
      },
    ],
  },
};

export const defaultData = { common, es: langs.es, en: langs.en };

export const LANGS = ["es", "en"];

/** Une los datos comunes con los de un idioma y agrega la dirección. */
export function buildResume(data, lang) {
  const r = { ...data.common, ...data[lang] };
  r.address = [r.city, r.country].filter(Boolean).join(", ");
  return r;
}
