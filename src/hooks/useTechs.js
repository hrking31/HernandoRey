import { useEffect, useState } from "react";
import { loadTechs, readCachedTechs } from "../content/techStore";

// Tecnologías guardadas en Firestore. Se parte de la última copia del
// navegador; solo en la primera visita está vacía hasta que llegan.
export default function useTechs() {
  const [items, setItems] = useState(() => readCachedTechs() ?? []);

  useEffect(() => {
    let active = true;
    loadTechs().then((d) => active && d && setItems(d));
    return () => {
      active = false;
    };
  }, []);

  return items;
}
