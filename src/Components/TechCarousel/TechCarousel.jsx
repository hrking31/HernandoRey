import { useTranslation } from "react-i18next";
import TechLogo from "./TechLogo";

// ghost: borde punteado y sin color, para las que ningún proyecto muestra aún.
function TechChip({ tech, ghost = false, className = "", style }) {
  return (
    <span
      style={style}
      className={`flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-bold whitespace-nowrap ${
        ghost
          ? "border-dashed border-line text-muted dark:border-line-dark dark:text-muted-dark"
          : "border-line bg-card dark:border-line-dark dark:bg-card-dark"
      } ${className}`}
    >
      <TechLogo tech={tech} muted={ghost} />
      {tech.name}
    </span>
  );
}

function GroupTitle({ title, note }) {
  return (
    <div>
      <p className="text-[1.05rem] font-extrabold">{title}</p>
      <p className="mb-3 text-sm font-semibold text-muted dark:text-muted-dark">{note}</p>
    </div>
  );
}

// Cada mitad de la cinta debe ser más ancha que la pantalla para que no queden
// huecos: si el grupo tiene pocas tecnologías, se repite la lista.
const MIN_CHIPS = 14;

// Cinta en movimiento que se detiene al pasar el mouse. reverse = va al revés;
// onlyMobile = solo se ve en pantallas chicas (en las grandes va otro efecto).
function Marquee({ techs, ghost = false, reverse = false, onlyMobile = false }) {
  const half = Array.from({ length: Math.ceil(MIN_CHIPS / techs.length) }, () => techs).flat();
  const hide = onlyMobile ? "md:hidden" : "";
  return (
    <>
      <div
        className={`group overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] motion-reduce:hidden ${hide}`}
      >
        <ul
          className={`flex w-max gap-3 py-1 group-hover:[animation-play-state:paused] ${
            reverse ? "animate-marquee-reverse" : "animate-marquee"
          }`}
        >
          {[...half, ...half].map((tech, index) => (
            // Todo lo que se repite es solo para que la cinta no tenga cortes.
            <li key={index} aria-hidden={index >= techs.length}>
              <TechChip tech={tech} ghost={ghost} />
            </li>
          ))}
        </ul>
      </div>

      {/* Sin animación (preferencia del sistema): lista fija. */}
      <ul className={`hidden flex-wrap gap-2 motion-reduce:flex ${hide}`}>
        {techs.map((tech) => (
          <li key={tech.name}>
            <TechChip tech={tech} ghost={ghost} />
          </li>
        ))}
      </ul>
    </>
  );
}

// En pantallas grandes: la lista queda quieta y cada una se enciende con un
// resplandor, una tras otra.
function Encendidas({ techs }) {
  return (
    <ul className="hidden flex-wrap gap-2 py-2 md:flex">
      {techs.map((tech, i) => (
        <li key={tech.name}>
          <TechChip
            tech={tech}
            ghost
            className="animate-encender motion-reduce:animate-none"
            style={{ animationDelay: `${i * 0.7}s` }}
          />
        </li>
      ))}
    </ul>
  );
}

export default function TechCarousel({ techs }) {
  const { t } = useTranslation();
  const daily = techs.filter((tech) => tech.page === "diario");
  const other = techs.filter((tech) => tech.page === "otras");

  // Un grupo sin tecnologías no muestra ni su título.
  return (
    <>
      {daily.length > 0 && (
        <div className="mb-7 last:mb-0">
          <GroupTitle title={t("about.daily")} note={t("about.dailyNote")} />
          <Marquee techs={daily} />
        </div>
      )}

      {other.length > 0 && (
        <div>
          <GroupTitle title={t("about.other")} note={t("about.otherNote")} />
          <Marquee techs={other} ghost reverse onlyMobile />
          <Encendidas techs={other} />
        </div>
      )}
    </>
  );
}
