import { useEffect, useState } from "react";
import { LuPlus, LuTrash2 } from "react-icons/lu";
import { clone, loadCvData, saveCvData } from "../../content/cvStore";
import { useToast } from "./feedback";
import useWarnBeforeLeave from "../../hooks/useWarnBeforeLeave";
import { Button, Card, Field, Input, Plegable, SaveButton, TextArea } from "./ui";

// Editor de los datos del CV. Lo que se guarda aquí (config/cvData) lo leen la
// página Sobre mí y el botón "Generar PDF ATS": un solo lugar para los dos.
const LANG_TABS = [
  { lang: "es", label: "Español" },
  { lang: "en", label: "English" },
];

const BLANK_JOB = {
  jobTitle: "",
  employer: "",
  city: "",
  startDate: "",
  endDate: "",
  achievements: [""],
};
const BLANK_STUDY = { degree: "", school: "", graduationDate: "" };
const BLANK_PROJECT = { name: "", description: "" };

const toLines = (list) => list.join("\n");
const fromLines = (text) => text.split("\n");

function Group({ title, children }) {
  return (
    <fieldset className="grid gap-4 rounded-xl border border-line p-4 dark:border-line-dark">
      <legend className="px-2 text-sm font-black">{title}</legend>
      {children}
    </fieldset>
  );
}

// Lista de elementos con botones de quitar y agregar.
function ItemList({ items, blank, addLabel, onChange, render }) {
  return (
    <div className="grid gap-4">
      {items.map((item, i) => (
        <div key={i} className="grid gap-3 rounded-lg bg-chip/40 p-3 dark:bg-chip-dark/40">
          {render(item, (patch) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x))))}
          <div>
            <Button variant="ghost" onClick={() => onChange(items.filter((_, j) => j !== i))}>
              <LuTrash2 aria-hidden="true" className="size-4" />
              Quitar
            </Button>
          </div>
        </div>
      ))}
      <div>
        <Button variant="secondary" onClick={() => onChange([...items, clone(blank)])}>
          <LuPlus aria-hidden="true" className="size-4" />
          {addLabel}
        </Button>
      </div>
    </div>
  );
}

export default function CvEditor() {
  const [data, setData] = useState(null);
  const [lang, setLang] = useState("es");
  const [saved, setSaved] = useState(""); // lo último guardado, para saber si hay cambios
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const toast = useToast();

  useEffect(() => {
    let active = true;
    loadCvData(true).then((d) => {
      if (!active) return;
      const loaded = clone(d);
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
        <h2 className="text-xl font-black">Datos del CV</h2>
        <p className="mt-2 text-sm text-muted dark:text-muted-dark">Cargando…</p>
      </Card>
    );
  }

  const L = data[lang];
  const setL = (patch) => setData({ ...data, [lang]: { ...L, ...patch } });
  const setCommon = (patch) => setData({ ...data, common: { ...data.common, ...patch } });

  const handleSave = async () => {
    setSaving(true);
    try {
      const clean = clone(await saveCvData(data));
      setData(clean);
      setSaved(JSON.stringify(clean));
      setFailed(false);
      toast("Datos del CV guardados");
    } catch (error) {
      console.error("Error al guardar los datos del CV:", error);
      setFailed(true);
      toast("No se pudieron guardar los datos del CV", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Plegable title="Datos del CV" dirty={dirty}>
      <p className="mb-4 text-sm text-muted dark:text-muted-dark">
        Los cambios se reflejarán en “Sobre mí” y en el PDF ATS. Guarda los cambios y vuelve a generar el PDF para
        actualizarlo.
      </p>

      <div role="tablist" aria-label="Idioma de los datos" className="mb-5 flex gap-2">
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

      <div className="grid gap-5">
        <Group title="Contacto (igual en los dos idiomas)">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Ciudad">
              <Input value={data.common.city} onChange={(e) => setCommon({ city: e.target.value })} />
            </Field>
            <Field label="País">
              <Input value={data.common.country} onChange={(e) => setCommon({ country: e.target.value })} />
            </Field>
            <Field label="Correo">
              <Input value={data.common.email} onChange={(e) => setCommon({ email: e.target.value })} />
            </Field>
            <Field label="Teléfono" hint="Con indicativo y sin espacios: +573028446805">
              <Input value={data.common.phone} onChange={(e) => setCommon({ phone: e.target.value })} />
            </Field>
          </div>
          <Field label="Enlaces" hint="Uno por línea: Nombre | https://…">
            <TextArea
              rows={3}
              value={data.common.links.map((x) => `${x.label} | ${x.link}`).join("\n")}
              onChange={(e) =>
                setCommon({
                  links: e.target.value.split("\n").map((line) => {
                    const [label = "", ...rest] = line.split("|");
                    return { label: label.trim(), link: rest.join("|").trim() };
                  }),
                })
              }
            />
          </Field>
        </Group>

        <Group title={`Perfil (${lang === "es" ? "español" : "inglés"})`}>
          <Field label="Cargo">
            <Input value={L.jobTitle} onChange={(e) => setL({ jobTitle: e.target.value })} />
          </Field>
          <Field label="Perfil profesional">
            <TextArea
              rows={6}
              value={L.professionalSummary}
              onChange={(e) => setL({ professionalSummary: e.target.value })}
            />
          </Field>
        </Group>

        <Group title="Experiencia">
          <ItemList
            items={L.employmentHistory}
            blank={BLANK_JOB}
            addLabel="Agregar empleo"
            onChange={(employmentHistory) => setL({ employmentHistory })}
            render={(job, patch) => (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Cargo">
                    <Input value={job.jobTitle} onChange={(e) => patch({ jobTitle: e.target.value })} />
                  </Field>
                  <Field label="Empresa">
                    <Input value={job.employer} onChange={(e) => patch({ employer: e.target.value })} />
                  </Field>
                  <Field label="Desde">
                    <Input value={job.startDate} onChange={(e) => patch({ startDate: e.target.value })} />
                  </Field>
                  <Field label="Hasta" hint="Por ejemplo: Actualidad">
                    <Input value={job.endDate} onChange={(e) => patch({ endDate: e.target.value })} />
                  </Field>
                </div>
                <Field
                  label="Logros"
                  hint="Uno por línea. Lo que va antes de los dos puntos (el proyecto) sale en negrita."
                >
                  <TextArea
                    rows={7}
                    value={toLines(job.achievements)}
                    onChange={(e) => patch({ achievements: fromLines(e.target.value) })}
                  />
                </Field>
              </>
            )}
          />
        </Group>

        <Group title="Educación">
          <ItemList
            items={L.education}
            blank={BLANK_STUDY}
            addLabel="Agregar estudio"
            onChange={(education) => setL({ education })}
            render={(study, patch) => (
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Título">
                  <Input value={study.degree} onChange={(e) => patch({ degree: e.target.value })} />
                </Field>
                <Field label="Institución">
                  <Input value={study.school} onChange={(e) => patch({ school: e.target.value })} />
                </Field>
                <Field label="Año">
                  <Input
                    value={study.graduationDate}
                    onChange={(e) => patch({ graduationDate: e.target.value })}
                  />
                </Field>
              </div>
            )}
          />
        </Group>

        <Group title="Habilidades e idiomas">
          <Field label="Habilidades" hint="Una por línea, con el formato Categoría: lista">
            <TextArea
              rows={6}
              value={toLines(L.skills)}
              onChange={(e) => setL({ skills: fromLines(e.target.value) })}
            />
          </Field>
          <Field label="Idiomas" hint="Uno por línea">
            <TextArea
              rows={3}
              value={toLines(L.languages)}
              onChange={(e) => setL({ languages: fromLines(e.target.value) })}
            />
          </Field>
        </Group>

        <Group title="Proyectos destacados">
          <ItemList
            items={L.projects}
            blank={BLANK_PROJECT}
            addLabel="Agregar proyecto"
            onChange={(projects) => setL({ projects })}
            render={(project, patch) => (
              <>
                <Field label="Nombre">
                  <Input value={project.name} onChange={(e) => patch({ name: e.target.value })} />
                </Field>
                <Field label="Descripción">
                  <TextArea
                    rows={4}
                    value={project.description}
                    onChange={(e) => patch({ description: e.target.value })}
                  />
                </Field>
              </>
            )}
          />
        </Group>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <SaveButton
          status={saving ? "saving" : failed ? "error" : dirty ? "dirty" : "clean"}
          onClick={handleSave}
        />
      </div>
    </Plegable>
  );
}
