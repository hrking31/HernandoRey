import { useEffect, useState } from "react";
import { buildResume, emptyData, loadCvData, readCachedCvData } from "../content/cvStore";
import { useLang } from "../i18n/lang";

// Datos del CV en el idioma de la página, leídos de Firestore (config/cvData).
// Se parte de la última copia guardada en el navegador; solo en la primera
// visita las listas están vacías y la página no muestra esas secciones.
export default function useCvData() {
  const { lang } = useLang();
  const [data, setData] = useState(() => readCachedCvData() ?? emptyData);

  useEffect(() => {
    let active = true;
    loadCvData().then((d) => active && setData(d));
    return () => {
      active = false;
    };
  }, []);

  return buildResume(data, lang);
}
