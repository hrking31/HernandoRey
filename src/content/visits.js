import { doc, getDoc, increment, setDoc } from "firebase/firestore/lite";
import { db } from "../Components/Firebase/Firebase";

// Contadores de visitas en Firestore (colección "visitas"): solo un número por
// documento, nada del visitante. "sitio" es el portafolio; los otros tres son
// la tarjeta según cómo llegaron (los suma public/tarjeta/tarjeta.js).
export const COUNTERS = [
  { id: "sitio", label: "Sitio web" },
  { id: "nfc", label: "Tarjeta por NFC" },
  { id: "qr", label: "Tarjeta por QR" },
  { id: "enlace", label: "Tarjeta por enlace" },
];

/** Suma 1 visita al sitio: una vez por pestaña, sin contar el PC ni el panel. */
export function countSiteVisit() {
  const { hostname, pathname } = window.location;
  if (["localhost", "127.0.0.1"].includes(hostname)) return;
  if (pathname === "/admin" || pathname === "/signin") return;
  try {
    if (sessionStorage.getItem("siteVisit")) return;
    sessionStorage.setItem("siteVisit", "1");
  } catch {
    return;
  }
  // Si falla (sin internet o sin la regla publicada), el sitio sigue igual.
  setDoc(doc(db, "visitas", "sitio"), { total: increment(1) }, { merge: true }).catch(() => {});
}

/** Deja un contador en cero (solo el administrador, ver firestore.rules). */
export function resetVisits(id) {
  return setDoc(doc(db, "visitas", id), { total: 0 });
}

export async function loadVisits() {
  const snaps = await Promise.all(COUNTERS.map(({ id }) => getDoc(doc(db, "visitas", id))));
  return COUNTERS.map((counter, i) => ({ ...counter, total: snaps[i].data()?.total ?? 0 }));
}
