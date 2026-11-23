import { buildResume, defaultData } from "../content/cvDefault";
import { useLang } from "../i18n/lang";

// Datos del CV en el idioma de la página. Por ahora salen de cvDefault.js;
// más adelante aquí se leerá config/cvData de Firestore, con cvDefault.js
// como respaldo.
export default function useCvData() {
  const { lang } = useLang();
  return buildResume(defaultData, lang);
}
