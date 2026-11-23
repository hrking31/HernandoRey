import { doc, getDoc, setDoc } from "firebase/firestore/lite";
import { db } from "../Components/Firebase/Firebase";

// Los textos de la vista inicial se editan desde el panel y viven en Firestore
// (config/landing), uno por idioma. En los textos largos, **así** es negrita.
const landingRef = () => doc(db, "config", "landing");

export const LANDING_LANGS = ["es", "en"];
const FIELDS = ["hello", "role", "tagline", "available", "what", "production", "hobbies"];

const str = (v) => (typeof v === "string" ? v : "");

/** Deja un idioma con todos sus campos (vacíos si faltan). */
function normalizeLang(raw = {}) {
  const out = {};
  for (const k of FIELDS) out[k] = str(raw[k]);
  out.stats = (Array.isArray(raw.stats) ? raw.stats : []).map((s) => ({
    value: str(s?.value),
    label: str(s?.label),
  }));
  return out;
}

export function normalizeLanding(raw) {
  if (!raw || typeof raw !== "object") return null;
  return { es: normalizeLang(raw.es), en: normalizeLang(raw.en) };
}

/** Quita espacios y las cifras sin texto antes de guardar. */
export function cleanLanding(data) {
  const out = {};
  for (const l of LANDING_LANGS) {
    const d = normalizeLang(data[l]);
    for (const k of FIELDS) d[k] = d[k].trim();
    d.stats = d.stats
      .map((s) => ({ value: s.value.trim(), label: s.label.trim() }))
      .filter((s) => s.value && s.label);
    out[l] = d;
  }
  return out;
}

/** Textos vacíos: lo que se usa mientras llegan los guardados. */
export const emptyLanding = normalizeLanding({});

// Última versión leída, guardada en el navegador: la próxima visita muestra la
// portada al instante y luego se actualiza con lo de Firestore.
const LS_KEY = "landingData";

export function readCachedLanding() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? normalizeLanding(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function writeCachedLanding(data) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(data));
  } catch {
    // Sin acceso a localStorage: simplemente no hay copia en el navegador.
  }
}

let cache = null;

/** Textos guardados en Firestore, o null si todavía no se ha guardado nada. */
export function loadLanding(fresh = false) {
  if (!cache || fresh) {
    cache = getDoc(landingRef())
      .then((snap) => {
        if (!snap.exists()) return null;
        const data = normalizeLanding(snap.data());
        writeCachedLanding(data);
        return data;
      })
      .catch((error) => {
        console.error("Error al leer la vista inicial:", error);
        cache = null;
        return readCachedLanding();
      });
  }
  return cache;
}

export async function saveLanding(data) {
  const clean = cleanLanding(data);
  await setDoc(landingRef(), { ...clean, updatedAt: new Date().toISOString() });
  writeCachedLanding(clean);
  cache = Promise.resolve(clean);
  return clean;
}
