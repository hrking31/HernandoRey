import { useEffect, useState } from "react";
import { LuPlus, LuTrash2 } from "react-icons/lu";
import { emptyLanding, loadLanding, saveLanding } from "../../content/landingStore";
import { useToast } from "./feedback";
import useWarnBeforeLeave from "../../hooks/useWarnBeforeLeave";
import { Button, Card, Field, Grupo, Input, Plegable, SaveButton, TextArea } from "./ui";

// Editor de los textos de la vista inicial. Lo que se guarda aquí
// (config/landing) lo lee la portada. En los textos largos, **así** es negrita.
const LANG_TABS = [
  { lang: "es", label: "Español" },
  { lang: "en", label: "English" },
];

export default function LandingEditor() {
  const [data, setData] = useState(null);
  const [lang, setLang] = useState("es");
  const [saved, setSaved] = useState(""); // lo último guardado, para saber si hay cambios
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const toast = useToast();

  useEffect(() => {
    let active = true;
    loadLanding(true).then((stored) => {
      if (!active) return;
      const loaded = stored ?? emptyLanding;
      setData(loaded);
      setSaved(JSON.stringify(loaded));
    });
    return () => {
      active = false;
    };
  }, []);

  const dirty = data !== null && JSON.stringify(data) !== saved;
  useWarnBeforeLeave(dirty);

  if (!data) {
    return (
      <Card>
        <h2 className="text-xl font-black">Página de inicio</h2>
        <p className="mt-2 text-sm text-muted dark:text-muted-dark">Cargando…</p>
      </Card>
    );
  }

  const L = data[lang];
  const setL = (patch) => setData({ ...data, [lang]: { ...L, ...patch } });
  const setStat = (i, patch) =>
    setL({ stats: L.stats.map((s, j) => (j === i ? { ...s, ...patch } : s)) });

  const handleSave = async () => {
    setSaving(true);
    try {
      const clean = await saveLanding(data);
      setData(clean);
      setSaved(JSON.stringify(clean));
      setFailed(false);
      toast("Página de inicio guardada");
    } catch (error) {
      console.error("Error al guardar la página de inicio:", error);
      setFailed(true);
      toast("No se pudo guardar la página de inicio", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Plegable title="Página de inicio" en={["web"]} dirty={dirty}>
      <p className="mb-4 text-sm text-muted dark:text-muted-dark">
        Los textos de la portada. Para poner algo en negrita, escríbelo entre dobles asteriscos: **así**.
      </p>

      <div role="tablist" aria-label="Idioma de los textos" className="mb-5 flex gap-2">
        {LANG_TABS.map((tab) => (
          <Button
            key={tab.lang}
            role="tab"
            aria-selected={lang === tab.lang}
            variant={lang === tab.lang ? "primary" : "secondary"}
            onClick={() => setLang(tab.lang)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      <div className="grid gap-3">
        <Grupo title="Encabezado">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Saludo" hint="Va encima de tu nombre">
              <Input value={L.hello} onChange={(e) => setL({ hello: e.target.value })} />
            </Field>
            <Field label="Rol">
              <Input value={L.role} onChange={(e) => setL({ role: e.target.value })} />
            </Field>
          </div>
          <Field label="Línea bajo el rol">
            <Input value={L.tagline} onChange={(e) => setL({ tagline: e.target.value })} />
          </Field>
          <Field label="Disponibilidad" hint="El aviso verde que abre el correo">
            <Input value={L.available} onChange={(e) => setL({ available: e.target.value })} />
          </Field>
        </Grupo>

        <Grupo title="Párrafos">
          <Field label="Primer párrafo">
            <TextArea rows={3} value={L.what} onChange={(e) => setL({ what: e.target.value })} />
          </Field>
          <Field label="Segundo párrafo (proyectos en producción)">
            <TextArea rows={5} value={L.production} onChange={(e) => setL({ production: e.target.value })} />
          </Field>
        </Grupo>

        <Grupo title="Cifras">
          {L.stats.map((stat, i) => (
            <div key={i} className="grid gap-3 sm:grid-cols-[8rem_1fr_auto] sm:items-end">
              <Field label="Valor">
                <Input value={stat.value} onChange={(e) => setStat(i, { value: e.target.value })} />
              </Field>
              <Field label="Texto">
                <Input value={stat.label} onChange={(e) => setStat(i, { label: e.target.value })} />
              </Field>
              <Button variant="ghost" onClick={() => setL({ stats: L.stats.filter((_, j) => j !== i) })}>
                <LuTrash2 aria-hidden="true" className="size-4" />
                Quitar
              </Button>
            </div>
          ))}
          <div>
            <Button
              variant="secondary"
              onClick={() => setL({ stats: [...L.stats, { value: "", label: "" }] })}
            >
              <LuPlus aria-hidden="true" className="size-4" />
              Agregar cifra
            </Button>
          </div>
        </Grupo>

        <Grupo title="Línea final">
          <Field label="Línea final (aficiones)">
            <TextArea rows={2} value={L.hobbies} onChange={(e) => setL({ hobbies: e.target.value })} />
          </Field>
        </Grupo>
      </div>

      <div className="mt-6">
        <SaveButton
          status={saving ? "saving" : failed ? "error" : dirty ? "dirty" : "clean"}
          onClick={handleSave}
        />
      </div>
    </Plegable>
  );
}
