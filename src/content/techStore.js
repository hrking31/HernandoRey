import { doc, getDoc, setDoc } from "firebase/firestore/lite";
import { db } from "../Components/Firebase/Firebase";

// Las tecnologías viven solo en Firestore (config/tecnologias) y se editan desde
// el panel: de ahí salen los logos de "Sobre mí" y las Habilidades del PDF.
const techRef = () => doc(db, "config", "tecnologias");

// En qué grupo de la página sale cada una ("" = no se muestra).
export const PAGE_GROUPS = [
  { value: "diario", label: "Diario" },
  { value: "otras", label: "Trabajado" },
];

// Cómo sale en el PDF ("" = no sale).
export const PDF_GROUPS = [
  { value: "experiencia", label: "Experiencia" },
  { value: "aprendiendo", label: "Aprendiendo" },
];

// Renglones de Habilidades del PDF, en el orden en que salen.
export const CATEGORIES = [
  { value: "frontend", es: "Frontend", en: "Frontend" },
  { value: "backend", es: "Backend y datos", en: "Backend & data" },
  { value: "pruebas", es: "Pruebas y herramientas", en: "Testing & tools" },
  { value: "iot", es: "IoT y electrónica", en: "IoT & electronics" },
  { value: "ia", es: "Inteligencia artificial", en: "Artificial intelligence" },
];

const LEARNING = { es: "Nociones (en aprendizaje)", en: "Familiar with (learning)" };

const str = (v) => (typeof v === "string" ? v.trim() : "");
const oneOf = (value, options) => (options.some((o) => o.value === value) ? value : "");

function normalizeTech(raw) {
  const image = str(raw?.image);
  const color = str(raw?.color);
  return {
    name: str(raw?.name),
    // Logo: dibujo de un solo trazo (path, 24×24) o imagen guardada aquí mismo.
    path: str(raw?.path),
    image: image.startsWith("data:image/") ? image : "",
    color: /^#[0-9a-f]{6}$/i.test(color) ? color : "",
    page: oneOf(raw?.page, PAGE_GROUPS),
    pdf: oneOf(raw?.pdf, PDF_GROUPS),
    category: oneOf(raw?.category, CATEGORIES) || CATEGORIES[0].value,
    // Texto distinto para el PDF; vacío = el nombre.
    pdfName: str(raw?.pdfName),
    pdfNameEn: str(raw?.pdfNameEn),
  };
}

/** Lista limpia (sin nombres vacíos ni repetidos), o null si no hay lista. */
export function normalizeTechs(raw) {
  if (!Array.isArray(raw?.items)) return null;
  const seen = new Set();
  return raw.items.map(normalizeTech).filter((tech) => {
    const key = tech.name.toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Renglones "Categoría: lista" de Habilidades para el PDF. */
export function skillLines(items, lang) {
  const l = lang === "en" ? "en" : "es";
  const label = (t) => (l === "en" && t.pdfNameEn) || t.pdfName || t.name;
  const line = (title, list) =>
    list.length > 0 ? `${title}: ${list.map(label).join(", ")}` : null;

  return [
    ...CATEGORIES.map((c) =>
      line(c[l], items.filter((t) => t.pdf === "experiencia" && t.category === c.value))
    ),
    line(LEARNING[l], items.filter((t) => t.pdf === "aprendiendo")),
  ].filter(Boolean);
}

/** Tecnologías con experiencia, agrupadas por categoría y en el orden del CV. */
export function groupTechs(items, lang) {
  const l = lang === "en" ? "en" : "es";
  return CATEGORIES.map((c) => ({
    title: c[l],
    names: items.filter((t) => t.pdf === "experiencia" && t.category === c.value).map((t) => t.name),
  })).filter((g) => g.names.length > 0);
}

// Última versión leída, guardada en el navegador: la próxima visita muestra la
// lista al instante y luego se actualiza con lo de Firestore.
const LS_KEY = "techData";

export function readCachedTechs() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? normalizeTechs(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function writeCachedTechs(items) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify({ items }));
  } catch {
    // Sin acceso a localStorage: simplemente no hay copia en el navegador.
  }
}

let cache = null;

/** Lista guardada en Firestore, o null si todavía no se ha guardado nada. */
export function loadTechs(fresh = false) {
  if (!cache || fresh) {
    cache = getDoc(techRef())
      .then((snap) => {
        if (!snap.exists()) return null;
        const items = normalizeTechs(snap.data());
        if (items) writeCachedTechs(items);
        return items;
      })
      .catch((error) => {
        console.error("Error al leer las tecnologías:", error);
        cache = null;
        return readCachedTechs();
      });
  }
  return cache;
}

export async function saveTechs(list) {
  const items = normalizeTechs({ items: list });
  await setDoc(techRef(), { items, updatedAt: new Date().toISOString() });
  writeCachedTechs(items);
  cache = Promise.resolve(items);
  return items;
}
