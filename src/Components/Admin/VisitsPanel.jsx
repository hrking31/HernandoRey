import { useEffect, useState } from "react";
import { loadVisits } from "../../content/visits";
import { Card } from "./ui";

// Totales de visitas del sitio y de la tarjeta digital.
export default function VisitsPanel() {
  const [visits, setVisits] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    loadVisits()
      .then((loaded) => active && setVisits(loaded))
      .catch((error) => {
        console.error("Error al leer las visitas:", error);
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Card>
      <h2 className="mb-4 text-xl font-black">Visitas</h2>
      {!visits ? (
        <p className="text-sm text-muted dark:text-muted-dark">
          {failed
            ? "No se pudieron leer. Revisa que las reglas de Firestore estén publicadas."
            : "Cargando…"}
        </p>
      ) : (
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {visits.map(({ id, label, total }) => (
            <div key={id} className="rounded-xl border border-line p-4 dark:border-line-dark">
              <dt className="text-sm font-bold">{label}</dt>
              <dd className="text-3xl font-black lining-nums tabular-nums">{total}</dd>
            </div>
          ))}
        </dl>
      )}
    </Card>
  );
}
