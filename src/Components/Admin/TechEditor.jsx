import { useEffect, useRef, useState } from "react";
import { LuCheck, LuImage, LuPencil, LuPlus, LuTrash2, LuUpload } from "react-icons/lu";
import {
  CATEGORIES,
  loadTechs,
  normalizeTechs,
  PAGE_GROUPS,
  PDF_GROUPS,
  saveTechs,
} from "../../content/techStore";
import { readLogo } from "../../utils/logo";
import TechLogo from "../TechCarousel/TechLogo";
import { useConfirm, useToast } from "./feedback";
import useWarnBeforeLeave from "../../hooks/useWarnBeforeLeave";
import { Button, Card, Field, Input, Plegable, SaveButton, Select } from "./ui";

// Editor de las tecnologías (config/tecnologias): cómo sale cada una en la
// página "Sobre mí" y en las Habilidades del PDF.
const COLUMNS = [
  { page: "diario", title: "Uso a diario" },
  { page: "otras", title: "He trabajado con" },
];

const BLANK = { name: "", image: "", category: CATEGORIES[0].value };

// Botón que abre el selector de archivos y devuelve el archivo elegido.
function FileButton({ accept, onFile, children, ...props }) {
  const inputRef = useRef(null);
  return (
    <>
      <Button variant="secondary" onClick={() => inputRef.current?.click()} {...props}>
        {children}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onFile(file);
        }}
      />
    </>
  );
}

// Dos botones, de los que puede quedar encendido uno o ninguno. El encendido va
// relleno y con visto bueno, para saber el estado de un vistazo.
function Opciones({ label, tech, options, value, onChange }) {
  return (
    <div role="group" aria-label={`${label}: ${tech}`} className="flex items-center gap-2">
      <span className="w-14 shrink-0 text-xs font-black text-muted dark:text-muted-dark">{label}</span>
      <div className="grid flex-1 grid-cols-2 gap-1.5">
        {options.map((option) => {
          const on = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? "" : option.value)}
              className={`flex h-9 cursor-pointer items-center justify-center gap-1 rounded-lg border-[1.5px] px-1 text-xs font-extrabold transition ${
                on
                  ? "border-brand-strong bg-brand-strong text-white"
                  : "border-dashed border-line text-muted hover:border-brand dark:border-line-dark dark:text-muted-dark"
              }`}
            >
              {on && <LuCheck aria-hidden="true" className="size-3.5 shrink-0" />}
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TechRow({ tech, editing, onEdit, onChange, onUpload, onRemove }) {
  return (
    <li className="grid content-start gap-2 rounded-xl border border-line bg-surface/60 p-3 dark:border-line-dark dark:bg-surface-dark/60">
      <div className="flex items-center gap-2">
        <TechLogo tech={tech} className="size-5" />
        <span className="min-w-0 flex-1 truncate text-sm font-black">{tech.name}</span>
        <Button
          variant="ghost"
          className="w-10 px-0"
          onClick={onEdit}
          aria-expanded={editing}
          aria-label={`Editar ${tech.name}`}
          title="Editar"
        >
          <LuPencil aria-hidden="true" className="size-4" />
        </Button>
      </div>

      <Opciones
        label="Página"
        tech={tech.name}
        options={PAGE_GROUPS}
        value={tech.page}
        onChange={(page) => onChange({ page })}
      />
      <Opciones
        label="PDF"
        tech={tech.name}
        options={PDF_GROUPS}
        value={tech.pdf}
        onChange={(pdf) => onChange({ pdf })}
      />

      {/* La categoría solo importa cuando sale como experiencia. */}
      {tech.pdf === "experiencia" && (
        <Select
          aria-label={`Categoría de ${tech.name} en el PDF`}
          value={tech.category}
          onChange={(e) => onChange({ category: e.target.value })}
          className="h-9! text-sm!"
        >
          {CATEGORIES.map((category) => (
            <option key={category.value} value={category.value}>
              {category.es}
            </option>
          ))}
        </Select>
      )}

      {editing && (
        <div className="grid gap-3 border-t border-line pt-3 dark:border-line-dark">
          <Field label="Texto en el PDF" hint="Vacío = se usa el nombre">
            <Input value={tech.pdfName} onChange={(e) => onChange({ pdfName: e.target.value })} />
          </Field>
          <Field label="Texto en el PDF en inglés" hint="Vacío = igual que en español">
            <Input value={tech.pdfNameEn} onChange={(e) => onChange({ pdfNameEn: e.target.value })} />
          </Field>
          <div className="flex flex-wrap justify-between gap-2">
            <FileButton accept="image/*" onFile={onUpload}>
              <LuUpload aria-hidden="true" className="size-4" />
              {tech.image || tech.path ? "Cambiar logo" : "Subir logo"}
            </FileButton>
            <Button variant="danger" onClick={onRemove}>
              <LuTrash2 aria-hidden="true" className="size-4" />
              Eliminar
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function TechEditor() {
  const [items, setItems] = useState(null);
  const [saved, setSaved] = useState(""); // lo último guardado, para saber si hay cambios
  const [editing, setEditing] = useState(""); // nombre de la que se está editando
  const [draft, setDraft] = useState(BLANK);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();

  useEffect(() => {
    let active = true;
    loadTechs(true).then((stored) => {
      if (!active) return;
      const loaded = stored ?? [];
      setItems(loaded);
      setSaved(JSON.stringify(loaded));
    });
    return () => {
      active = false;
    };
  }, []);

  const dirty = items !== null && JSON.stringify(items) !== saved;
  useWarnBeforeLeave(dirty);

  if (!items) {
    return (
      <Card>
        <h2 className="text-xl font-black">Tecnologías o habilidades</h2>
        <p className="mt-2 text-sm text-muted dark:text-muted-dark">Cargando…</p>
      </Card>
    );
  }

  const update = (name, patch) =>
    setItems((list) => list.map((t) => (t.name === name ? { ...t, ...patch } : t)));

  const withLogo = async (file, apply) => {
    try {
      apply(await readLogo(file));
    } catch (error) {
      console.error("Error al leer el logo:", error);
      toast("No se pudo usar esa imagen. Prueba con un PNG o un SVG pequeño", "error");
    }
  };

  const handleRemove = async (name) => {
    const ok = await confirm(`¿Eliminar "${name}" de las tecnologías?\nSe aplica al guardar.`);
    if (!ok) return;
    setItems((list) => list.filter((t) => t.name !== name));
    setEditing("");
  };

  const handleAdd = (event) => {
    event.preventDefault();
    const name = draft.name.trim();
    if (!name) return toast("Escribe el nombre de la tecnología", "error");
    if (items.some((t) => t.name.toLowerCase() === name.toLowerCase())) {
      return toast(`"${name}" ya está en la lista`, "error");
    }
    const added = normalizeTechs({
      items: [{ ...draft, name, page: "diario", pdf: "experiencia" }],
    });
    setItems([...items, ...added]);
    setDraft(BLANK);
    toast(`"${name}" agregada. Recuerda guardar`);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const clean = await saveTechs(items);
      setItems(clean);
      setSaved(JSON.stringify(clean));
      setFailed(false);
      toast("Tecnologías guardadas");
    } catch (error) {
      console.error("Error al guardar las tecnologías:", error);
      setFailed(true);
      toast("No se pudieron guardar las tecnologías", "error");
    } finally {
      setSaving(false);
    }
  };

  const rows = (list) =>
    list.map((tech) => (
      <TechRow
        key={tech.name}
        tech={tech}
        editing={editing === tech.name}
        onEdit={() => setEditing(editing === tech.name ? "" : tech.name)}
        onChange={(patch) => update(tech.name, patch)}
        onUpload={(file) => withLogo(file, (image) => update(tech.name, { image }))}
        onRemove={() => handleRemove(tech.name)}
      />
    ));

  const hidden = items.filter((t) => !t.page);

  return (
    <Plegable title="Tecnologías o habilidades" en={["web", "pdf"]} dirty={dirty}>
      <div className="grid gap-5 md:grid-cols-2">
        {COLUMNS.map((column) => {
          const list = items.filter((t) => t.page === column.page);
          return (
            <section key={column.page} className="flex flex-col gap-3">
              <h3 className="border-b-2 border-brand pb-1 font-black">
                {column.title} ({list.length})
              </h3>
              <ul className="grid gap-3">{rows(list)}</ul>
            </section>
          );
        })}
      </div>

      {hidden.length > 0 && (
        <section className="mt-6 flex flex-col gap-3">
          <h3 className="border-b-2 border-line pb-1 font-black dark:border-line-dark">
            No se muestran en la página ({hidden.length})
          </h3>
          <ul className="grid gap-3 md:grid-cols-2">{rows(hidden)}</ul>
        </section>
      )}

      <form
        onSubmit={handleAdd}
        className="mt-6 grid gap-4 rounded-xl border-2 border-dashed border-brand/50 p-4"
      >
        <h3 className="font-black">Agregar tecnología</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Nombre">
            <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          </Field>
          <Field label="Categoría en el PDF">
            <Select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
              {CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.es}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid size-11 place-items-center rounded-lg border border-line dark:border-line-dark">
            {draft.image ? (
              <TechLogo tech={draft} className="size-7" />
            ) : (
              <LuImage aria-hidden="true" className="size-5 text-muted dark:text-muted-dark" />
            )}
          </span>
          <FileButton
            accept="image/*"
            onFile={(file) => withLogo(file, (image) => setDraft((d) => ({ ...d, image })))}
          >
            <LuUpload aria-hidden="true" className="size-4" />
            Subir logo
          </FileButton>
          <Button type="submit" className="ml-auto">
            <LuPlus aria-hidden="true" className="size-4" />
            Agregar
          </Button>
        </div>
      </form>

      <div className="mt-6">
        <SaveButton
          status={saving ? "saving" : failed ? "error" : dirty ? "dirty" : "clean"}
          onClick={handleSave}
        />
      </div>
    </Plegable>
  );
}
