import { useEffect } from "react";

// Si hay cambios sin guardar, el navegador pregunta antes de cerrar o recargar.
export default function useWarnBeforeLeave(active) {
  useEffect(() => {
    if (!active) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [active]);
}
