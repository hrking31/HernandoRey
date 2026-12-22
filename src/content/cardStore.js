import { doc, getDoc, setDoc } from "firebase/firestore/lite";
import { db } from "../Components/Firebase/Firebase";

// Textos de la tarjeta digital (/tarjeta) que se editan desde el panel y viven
// en Firestore (config/tarjeta). La tarjeta es una página aparte, sin React, y
// los lee ella misma (public/tarjeta/tarjeta.js).
const cardRef = () => doc(db, "config", "tarjeta");

const FIELDS = ["role", "sub", "avail"];

// Los mismos textos que trae la tarjeta: se ven en el panel mientras no se haya
// guardado nada.
const defaultCard = {
  es: {
    role: "Desarrollador Full Stack",
    sub: "Ingeniero electrónico · React, Node.js y Firebase · IA · IoT con ESP32",
    avail: "Disponible · remoto, Barranquilla o reubicación",
  },
  en: {
    role: "Full Stack Developer",
    sub: "Electronics engineer · React, Node.js & Firebase · AI · IoT with ESP32",
    avail: "Available · remote, Barranquilla or relocation",
  },
};

/** Deja los dos idiomas completos; un campo vacío vuelve al texto original. */
function normalizeCard(raw) {
  const out = {};
  for (const lang of ["es", "en"]) {
    out[lang] = {};
    for (const k of FIELDS) {
      const value = raw?.[lang]?.[k];
      out[lang][k] = (typeof value === "string" && value.trim()) || defaultCard[lang][k];
    }
  }
  return out;
}

export async function loadCard() {
  const snap = await getDoc(cardRef());
  return normalizeCard(snap.data());
}

export async function saveCard(data) {
  const clean = normalizeCard(data);
  await setDoc(cardRef(), { ...clean, updatedAt: new Date().toISOString() });
  return clean;
}
