// Piezas de formulario del panel de administración.
import { createContext, useContext, useId, useState } from "react";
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

const AcordeonContext = createContext(null);

// Dentro de un Acordeon solo hay una sección abierta: al abrir otra, la que
// estaba abierta se cierra.
export function Acordeon({ children }) {
  const [openId, setOpenId] = useState(null);
  return (
    <AcordeonContext.Provider value={{ openId, setOpenId }}>{children}</AcordeonContext.Provider>
  );
}

// Estado abierto/cerrado de una sección. Empieza cerrada.
function useSeccion() {
  const id = useId();
  const accordion = useContext(AcordeonContext);
  const [own, setOwn] = useState(false);
  const open = accordion ? accordion.openId === id : own;
  const toggle = () =>
    accordion ? accordion.setOpenId(open ? null : id) : setOwn((v) => !v);
  return { open, toggle, bodyId: `${id}cuerpo` };
}

// Dónde se ve lo que se edita: una mini ventana de navegador para la web y una
// mini hoja con la esquina doblada para el PDF.
const DESTINOS = {
  web: (
    <span
      key="web"
      title="Se muestra en la web"
      className="inline-flex h-7 w-9 flex-col overflow-hidden rounded-md border-[1.5px] border-sky-700 dark:border-sky-400"
    >
      <span aria-hidden="true" className="flex h-2 items-center gap-0.5 bg-sky-700 px-1 dark:bg-sky-400">
        <span className="size-1 rounded-full bg-white dark:bg-sky-950" />
        <span className="size-1 rounded-full bg-white dark:bg-sky-950" />
        <span className="size-1 rounded-full bg-white dark:bg-sky-950" />
      </span>
      <span className="grid flex-1 place-items-center text-[10px] leading-none font-black text-sky-800 dark:text-sky-300">
        WEB
      </span>
    </span>
  ),
  pdf: (
    <span
      key="pdf"
      title="Sale en el PDF"
      className="relative inline-flex h-7 w-8 items-end justify-center rounded-sm bg-red-700 pb-1 text-[10px] leading-none font-black text-white [clip-path:polygon(0_0,calc(100%-9px)_0,100%_9px,100%_100%,0_100%)]"
    >
      <span aria-hidden="true" className="absolute top-0 right-0 size-[9px] rounded-bl-sm bg-red-300" />
      PDF
    </span>
  ),
};

function Destinos({ en }) {
  if (!en) return null;
  return <span className="flex shrink-0 items-center gap-1.5">{en.map((key) => DESTINOS[key])}</span>;
}

// Sección del panel que se abre y se cierra con una flecha (como los proyectos).
// Empieza cerrada; el contenido sigue montado al cerrarla, así no se pierde lo
// que se esté editando. `dirty` pone un punto en la esquina de la flecha: avisa
// de cambios sin guardar aunque la sección esté cerrada. `en` lista dónde se ve
// ("web", "pdf").
export function Plegable({ title, en, dirty = false, children }) {
  const { open, toggle, bodyId } = useSeccion();
  return (
    <section className="rounded-2xl border border-line bg-card dark:border-line-dark dark:bg-card-dark">
      <h2>
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={bodyId}
          className="group flex w-full cursor-pointer items-center gap-3 rounded-2xl p-4 text-left text-xl font-black transition-colors hover:bg-chip/50 md:px-6 dark:hover:bg-chip-dark/50"
        >
          <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
            {title}
            <Destinos en={en} />
          </span>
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
        {/* Las opciones de adentro (Grupo) también se abren de a una. */}
        <Acordeon>{children}</Acordeon>
      </div>
    </section>
  );
}

// Opción plegable dentro de una sección. También empieza cerrada y mantiene su
// contenido montado.
export function Grupo({ title, en, children }) {
  const { open, toggle, bodyId } = useSeccion();
  return (
    <div className="rounded-xl border border-line dark:border-line-dark">
      <h3>
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={bodyId}
          className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-2 text-left text-sm font-black transition-colors hover:bg-chip/50 dark:hover:bg-chip-dark/50"
        >
          {title}
          <Destinos en={en} />
          <LuChevronDown
            aria-hidden="true"
            className={`ml-auto size-5 shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          />
        </button>
      </h3>
      <div id={bodyId} hidden={!open}>
        <div className="grid gap-4 px-4 pt-2 pb-4">{children}</div>
      </div>
    </div>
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
