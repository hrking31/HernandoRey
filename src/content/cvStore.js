import { doc, getDoc, setDoc } from "firebase/firestore/lite";
import { db } from "../Components/Firebase/Firebase";

// Los datos del CV viven solo en Firestore (config/cvData) y se editan desde
// el panel. Aquí no hay contenido personal: emptyData es la forma vacía (con
// los títulos de las secciones) que se usa mientras cargan o si falta algún campo.
const cvRef = () => doc(db, "config", "cvData");

export const clone = (o) => JSON.parse(JSON.stringify(o));

export const LANGS = ["es", "en"];

const LIST_KEYS = ["education", "skills", "languages", "employmentHistory", "projects"];

const emptyLang = (ui) => ({
  ui,
  jobTitle: "",
  professionalSummary: "",
  education: [],
  skills: [],
  languages: [],
  employmentHistory: [],
  projects: [],
});

export const emptyData = {
  common: { firstName: "", lastName: "", city: "", country: "", phone: "", email: "", links: [] },
  es: emptyLang({
    about: "Perfil",
    experience: "Experiencia",
    projects: "Proyectos destacados",
    education: "Educación",
    links: "Enlaces",
    skills: "Habilidades",
    languages: "Idiomas",
  }),
  en: emptyLang({
    about: "About Me",
    experience: "Work Experience",
    projects: "Selected Projects",
    education: "Education",
    links: "Links",
    skills: "Skills",
    languages: "Languages",
  }),
};

/** Une los datos comunes con los de un idioma y agrega la dirección. */
export function buildResume(data, lang) {
  const r = { ...data.common, ...data[lang] };
  r.address = [r.city, r.country].filter(Boolean).join(", ");
  return r;
}

/** Completa lo que falte en datos guardados con la forma vacía. */
export function normalizeData(raw) {
  if (!raw || typeof raw !== "object") return clone(emptyData);
  const out = { common: { ...clone(emptyData.common), ...(raw.common || {}) } };
  if (!Array.isArray(out.common.links)) out.common.links = [];
  for (const l of LANGS) {
    const base = emptyData[l];
    const got = raw[l] || {};
    out[l] = { ...clone(base), ...got, ui: { ...base.ui, ...(got.ui || {}) } };
    for (const k of LIST_KEYS) {
      if (!Array.isArray(out[l][k])) out[l][k] = [];
    }
  }
  return out;
}

const lines = (list) => list.map((x) => String(x).trim()).filter(Boolean);

/** Quita espacios y deja fuera líneas o elementos vacíos antes de guardar. */
export function cleanData(data) {
  const out = clone(data);
  out.common.links = out.common.links
    .map((x) => ({ label: x.label.trim(), link: x.link.trim() }))
    .filter((x) => x.label && x.link);
  for (const l of LANGS) {
    const d = out[l];
    d.skills = lines(d.skills);
    d.languages = lines(d.languages);
    d.employmentHistory = d.employmentHistory
      .map((j) => ({ ...j, achievements: lines(j.achievements) }))
      .filter((j) => j.jobTitle.trim());
    d.education = d.education.filter((e) => e.degree.trim());
    d.projects = d.projects.filter((p) => p.name.trim());
  }
  return out;
}

// Última versión leída, guardada en el navegador: la próxima visita muestra el
// CV al instante y luego se actualiza con lo de Firestore.
const LS_KEY = "cvData";

export function readCachedCvData() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? normalizeData(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function writeCachedCvData(data) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(data));
  } catch {
    // Sin acceso a localStorage: simplemente no hay copia en el navegador.
  }
}

let cache = null;

/** Datos del CV guardados en Firestore. `fresh` fuerza leer de nuevo. */
export function loadCvData(fresh = false) {
  if (!cache || fresh) {
    cache = getDoc(cvRef())
      .then((snap) => {
        if (!snap.exists()) return clone(emptyData);
        const data = normalizeData(snap.data());
        writeCachedCvData(data);
        return data;
      })
      .catch((error) => {
        console.error("Error al leer los datos del CV:", error);
        cache = null;
        return readCachedCvData() ?? clone(emptyData);
      });
  }
  return cache;
}

export async function saveCvData(data) {
  const clean = cleanData(data);
  await setDoc(cvRef(), { ...clean, updatedAt: new Date().toISOString() });
  writeCachedCvData(clean);
  cache = Promise.resolve(clean);
  return clean;
}
