import { useEffect, useState } from "react";
import { emptyLanding, loadLanding, readCachedLanding } from "../content/landingStore";
import { useLang } from "../i18n/lang";

// Textos de la vista inicial en el idioma de la página, leídos de Firestore
// (config/landing). Se parte de la última copia guardada en el navegador; solo
// en la primera visita están vacíos hasta que llegan los de Firestore.
export default function useLanding() {
  const { lang } = useLang();
  const [data, setData] = useState(() => readCachedLanding() ?? emptyLanding);

  useEffect(() => {
    let active = true;
    loadLanding().then((d) => active && d && setData(d));
    return () => {
      active = false;
    };
  }, []);

  return data[lang];
}
