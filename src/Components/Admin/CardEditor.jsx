import { useEffect, useState } from "react";
import { loadCard, saveCard } from "../../content/cardStore";
import { useToast } from "./feedback";
import useWarnBeforeLeave from "../../hooks/useWarnBeforeLeave";
import { Field, Grupo, Input, Plegable, SaveButton, TextArea } from "./ui";

// Editor de los textos de la tarjeta digital (/tarjeta).
const LANGS = [
  { lang: "es", title: "Español" },
  { lang: "en", title: "English" },
];

export default function CardEditor() {
  const [data, setData] = useState(null);
  const [saved, setSaved] = useState(""); // lo último guardado, para saber si hay cambios
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const toast = useToast();

  useEffect(() => {
    let active = true;
    loadCard()
      .then((loaded) => {
        if (!active) return;
        setData(loaded);
        setSaved(JSON.stringify(loaded));
      })
      .catch((error) => {
        console.error("Error al leer la tarjeta:", error);
        if (active) setLoadFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const dirty = data !== null && JSON.stringify(data) !== saved;
  useWarnBeforeLeave(dirty);

  const setField = (lang, field, value) =>
    setData({ ...data, [lang]: { ...data[lang], [field]: value } });

  const handleSave = async () => {
    setSaving(true);
    try {
      const clean = await saveCard(data);
      setData(clean);
      setSaved(JSON.stringify(clean));
      setFailed(false);
      toast("Tarjeta guardada");
    } catch (error) {
      console.error("Error al guardar la tarjeta:", error);
      setFailed(true);
      toast("No se pudo guardar la tarjeta", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Plegable title="Tarjeta digital" en={["web"]} dirty={dirty}>
      {!data ? (
        <p className="text-sm text-muted dark:text-muted-dark">
          {loadFailed ? "No se pudieron leer los textos. Recarga la página." : "Cargando…"}
        </p>
      ) : (
        <>
          <p className="mb-4 text-sm text-muted dark:text-muted-dark">
            Los textos de tu tarjeta (/tarjeta). Si dejas un campo vacío, vuelve el texto original.
          </p>

          <div className="grid gap-3">
            {LANGS.map(({ lang, title }) => (
              <Grupo key={lang} title={title}>
                <Field label="Cargo">
                  <Input value={data[lang].role} onChange={(e) => setField(lang, "role", e.target.value)} />
                </Field>
                <Field label="Descripción">
                  <TextArea rows={2} value={data[lang].sub} onChange={(e) => setField(lang, "sub", e.target.value)} />
                </Field>
                <Field label="Disponibilidad" hint="El aviso verde">
                  <Input value={data[lang].avail} onChange={(e) => setField(lang, "avail", e.target.value)} />
                </Field>
              </Grupo>
            ))}
          </div>

          <div className="mt-6">
            <SaveButton
              status={saving ? "saving" : failed ? "error" : dirty ? "dirty" : "clean"}
              onClick={handleSave}
            />
          </div>
        </>
      )}
    </Plegable>
  );
}
