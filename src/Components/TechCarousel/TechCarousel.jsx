import { useTranslation } from "react-i18next";
import TechLogo from "./TechLogo";

// ghost: borde punteado y sin color, para las que ningún proyecto muestra aún.
function TechChip({ tech, ghost = false }) {
  return (
    <span
      className={`flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-bold whitespace-nowrap ${
        ghost
          ? "border-dashed border-line text-muted dark:border-line-dark dark:text-muted-dark"
          : "border-line bg-card dark:border-line-dark dark:bg-card-dark"
      }`}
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

          {/* En pantalla: cinta en movimiento que se detiene al pasar el mouse. */}
          <div className="group overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] motion-reduce:hidden">
            <ul className="flex w-max animate-marquee gap-3 py-1 group-hover:[animation-play-state:paused]">
              {[...daily, ...daily].map((tech, index) => (
                // La segunda copia solo existe para que la cinta no tenga cortes.
                <li key={index} aria-hidden={index >= daily.length}>
                  <TechChip tech={tech} />
                </li>
              ))}
            </ul>
          </div>

          {/* Sin animación (preferencia del sistema): lista fija. */}
          <ul className="hidden flex-wrap gap-2 motion-reduce:flex">
            {daily.map((tech) => (
              <li key={tech.name}>
                <TechChip tech={tech} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {other.length > 0 && (
        <>
          <GroupTitle title={t("about.other")} note={t("about.otherNote")} />
          <ul className="flex flex-wrap gap-2">
            {other.map((tech) => (
              <li key={tech.name}>
                <TechChip tech={tech} ghost />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
