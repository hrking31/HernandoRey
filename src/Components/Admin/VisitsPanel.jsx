import { useEffect, useState } from "react";
import { LuEraser } from "react-icons/lu";
import { loadVisits, resetVisits } from "../../content/visits";
import { useConfirm, useToast } from "./feedback";
import { Button, Card } from "./ui";

// Totales de visitas del sitio y de la tarjeta digital.
export default function VisitsPanel() {
  const [visits, setVisits] = useState(null);
  const [failed, setFailed] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();

  const handleReset = async ({ id, label }) => {
    const ok = await confirm(`¿Poner en cero "${label}"?\nEl conteo anterior no se puede recuperar.`, {
      confirmLabel: "Limpiar",
    });
    if (!ok) return;
    try {
      await resetVisits(id);
      setVisits((list) => list.map((v) => (v.id === id ? { ...v, total: 0 } : v)));
      toast(`${label}: en cero`);
    } catch (error) {
      console.error("Error al limpiar las visitas:", error);
      toast("No se pudo limpiar. Revisa las reglas de Firestore.", "error");
    }
  };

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
          {visits.map((visit) => (
            <div key={visit.id} className="rounded-xl border border-line p-4 dark:border-line-dark">
              <dt className="text-sm font-bold">{visit.label}</dt>
              <dd className="mt-2 flex items-center justify-between gap-2">
                <span className="text-3xl font-black lining-nums tabular-nums">{visit.total}</span>
                <Button
                  variant="secondary"
                  className="w-10 shrink-0 !px-0"
                  aria-label={`Limpiar ${visit.label}`}
                  title="Poner en cero"
                  disabled={visit.total === 0}
                  onClick={() => handleReset(visit)}
                >
                  <LuEraser aria-hidden="true" className="size-4" />
                </Button>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </Card>
  );
}
