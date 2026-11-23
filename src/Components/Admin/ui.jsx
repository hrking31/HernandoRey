// Piezas de formulario del panel de administración.
import { useId, useState } from "react";
import { LuCheck, LuChevronDown, LuRotateCw, LuSave } from "react-icons/lu";

const controlClass =
  "w-full rounded-lg border border-line bg-surface px-3 text-[15px] text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30 dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark";

const variants = {
  primary: "bg-brand-strong text-white hover:brightness-110",
  secondary:
    "border-[1.5px] border-line hover:border-brand dark:border-line-dark",
  danger: "bg-red-700 text-white hover:bg-red-800",
  ghost: "text-muted hover:text-brand-strong dark:text-muted-dark dark:hover:text-brand",
};

export function Button({ variant = "primary", className = "", type = "button", ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-extrabold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

export function Card({ as: Tag = "section", className = "", children, ...props }) {
  return (
    <Tag
      className={`rounded-2xl border border-line bg-card p-5 md:p-6 dark:border-line-dark dark:bg-card-dark ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

// Botón de guardar que muestra en qué va el proceso, sin depender del aviso
// emergente (que desaparece solo): clean = todo guardado, dirty = hay cambios
// sin guardar, saving = guardando, error = falló y queda así hasta reintentar.
const SAVE_STATES = {
  clean: { variant: "secondary", label: "Guardado", icon: LuCheck, disabled: true },
  dirty: { variant: "primary", label: "Guardar cambios", icon: LuSave, disabled: false },
  saving: { variant: "primary", label: "Guardando…", icon: LuSave, disabled: true },
  error: { variant: "danger", label: "Error, reintentar", icon: LuRotateCw, disabled: false },
};

export function SaveButton({ status, onClick }) {
  const { variant, label, icon: Icon, disabled } = SAVE_STATES[status];
  return (
    <Button variant={variant} onClick={onClick} disabled={disabled} aria-live="polite">
      <Icon aria-hidden="true" className="size-4" />
      {label}
    </Button>
  );
}

// Sección del panel que se abre y se cierra con una flecha (como los proyectos).
// Empieza cerrada; el contenido sigue montado al cerrarla, así no se pierde lo
// que se esté editando. `dirty` pone un punto en la esquina de la flecha: avisa
// de cambios sin guardar aunque la sección esté cerrada.
export function Plegable({ title, dirty = false, children }) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  return (
    <section className="rounded-2xl border border-line bg-card dark:border-line-dark dark:bg-card-dark">
      <h2>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={bodyId}
          className="group flex w-full cursor-pointer items-center gap-3 rounded-2xl p-4 text-left text-xl font-black transition-colors hover:bg-chip/50 md:px-6 dark:hover:bg-chip-dark/50"
        >
          {title}
          {/* La flecha vive en un círculo bien visible. Con cambios sin guardar el
              círculo se ilumina y un aro pulsa a su alrededor (quieto si se pide
              reducir el movimiento); no ocupa espacio extra. */}
          <span className="relative ml-auto flex shrink-0">
            {dirty && (
              <span
                role="img"
                aria-label="Cambios sin guardar"
                title="Cambios sin guardar"
                className="pointer-events-none absolute inset-0"
              >
                <span className="absolute inset-0 rounded-full ring-[3px] ring-brand motion-safe:animate-ping" />
              </span>
            )}
            <span
              className={`grid size-10 place-items-center rounded-full border-2 transition-colors ${
                dirty
                  ? "border-brand bg-brand/15 text-brand-strong dark:text-brand"
                  : "border-line bg-chip group-hover:border-brand dark:border-line-dark dark:bg-chip-dark"
              }`}
            >
              <LuChevronDown
                aria-hidden="true"
                className={`size-6 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
              />
            </span>
          </span>
        </button>
      </h2>
      <div id={bodyId} hidden={!open} className="px-5 pb-5 md:px-6 md:pb-6">
        {children}
      </div>
    </section>
  );
}

// Etiqueta + control. `hint` es un texto de ayuda bajo el campo.
export function Field({ label, hint, warning, className = "", children }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-sm font-bold">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted dark:text-muted-dark">{hint}</span>}
      {warning && (
        <span className="text-xs font-bold text-amber-800 dark:text-amber-300">{warning}</span>
      )}
    </label>
  );
}

export function Input({ className = "", ...props }) {
  return <input className={`h-11 ${controlClass} ${className}`} {...props} />;
}

export function TextArea({ className = "", rows = 3, ...props }) {
  return <textarea rows={rows} className={`py-2 ${controlClass} ${className}`} {...props} />;
}

export function Select({ className = "", children, ...props }) {
  return (
    <select className={`h-11 ${controlClass} ${className}`} {...props}>
      {children}
    </select>
  );
}

export function Checkbox({ label, ...props }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-bold">
      <input type="checkbox" className="size-5 accent-brand-strong" {...props} />
      {label}
    </label>
  );
}
