import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore/lite";
import { db } from "../Components/Firebase/Firebase";
import { safeUrl } from "../utils/safeUrl";
import { useLang } from "../i18n/lang";

// Últimos enlaces leídos, guardados en el navegador: el botón de descarga sale
// al instante y luego se actualiza con lo de Firestore.
const LS_KEY = "cvUrls";

function readCachedUrls() {
  try {
    const data = JSON.parse(localStorage.getItem(LS_KEY));
    return { es: safeUrl(data?.es), en: safeUrl(data?.en) };
  } catch {
    return { es: "", en: "" };
  }
}

function writeCachedUrls(urls) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(urls));
  } catch {
    // Sin acceso a localStorage: simplemente no hay copia en el navegador.
  }
}

// URLs públicas de los dos CV, guardadas desde el panel en config/cv:
// url (español) y urlEn (inglés).
export function useCvUrls() {
  const [urls, setUrls] = useState(readCachedUrls);

  useEffect(() => {
    let active = true;
    getDoc(doc(db, "config", "cv"))
      .then((snapshot) => {
        if (!active || !snapshot.exists()) return;
        const data = snapshot.data();
        const next = { es: safeUrl(data.url), en: safeUrl(data.urlEn) };
        writeCachedUrls(next);
        setUrls(next);
      })
      .catch((error) => console.error("Error al obtener el CV:", error));
    return () => {
      active = false;
    };
  }, []);

  return urls;
}

// El CV del idioma de la página. Si aún no hay CV en inglés, se ofrece el de
// español para que el botón "Descargar CV" nunca quede vacío.
export default function useCvUrl() {
  const { lang } = useLang();
  const urls = useCvUrls();
  return (lang === "en" && urls.en) || urls.es;
}
