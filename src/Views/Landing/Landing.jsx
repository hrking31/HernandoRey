import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { LuArrowRight, LuDownload, LuMail } from "react-icons/lu";
import SocialMedia from "../../Components/SocialMedia/SocialMedia";
import MailLink from "../../Components/MailLink/MailLink";
import {
  Page,
  Section,
  Divider,
  bodyText,
  buttonPrimary,
  buttonSecondary,
} from "../../Components/Layout/Layout";
import useCvUrl from "../../hooks/useCvUrl";
import useLanding from "../../hooks/useLanding";
import useTechs from "../../hooks/useTechs";
import RevealText from "../../Components/RevealText/RevealText";
import { groupTechs } from "../../content/techStore";
import { inLang, loadProjects, readCachedProjects } from "../../utils/projects";
import { EMAIL, GITHUB, LINKEDIN } from "../../content/contact";
import { useLang } from "../../i18n/lang";

// Lo que va entre **dobles asteriscos** sale en negrita.
function Rich({ text }) {
  return text
    .split(/\*\*(.+?)\*\*/g)
    .map((part, i) => (i % 2 ? <strong key={i} className="font-black">{part}</strong> : part));
}

const sectionTitle = "text-[1.9rem] leading-[1.15] font-black min-[901px]:text-[2.4rem]";

// Los proyectos marcados como "Destacado" en el panel (hasta tres), con su
// insignia: cliente real o proyecto propio.
function FeaturedProjects() {
  const { t } = useTranslation();
  const { lang, to } = useLang();
  const [cached] = useState(readCachedProjects);
  const [projects, setProjects] = useState(cached ?? []);

  useEffect(() => {
    loadProjects()
      .then(setProjects)
      .catch((error) => console.error("Error al obtener proyectos:", error));
  }, []);

  const featured = projects
    .filter((p) => p.featured)
    .slice(0, 3)
    .map((p) => inLang(p, lang));
  if (featured.length === 0) return null;

  return (
    <Section className="mt-14">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className={sectionTitle}>{t("landing.featured")}</h2>
        <Link
          to={to("/proyectos")}
          className="font-extrabold text-brand-strong hover:underline dark:text-brand"
        >
          {t("landing.all")} →
        </Link>
      </div>
      <ul className="grid gap-5 min-[900px]:grid-cols-3">
        {featured.map((p) => (
          <li
            key={p.id}
            className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-5 dark:border-line-dark dark:bg-card-dark"
          >
            <span
              className={`self-start rounded-full px-3 py-0.5 text-[12.5px] font-extrabold ${
                p.client
                  ? "bg-green-600/13 text-green-800 dark:bg-green-400/13 dark:text-green-300"
                  : "bg-chip text-muted dark:bg-chip-dark dark:text-muted-dark"
              }`}
            >
              {p.client ? t("landing.badgeClient") : t("landing.badgeOwn")}
            </span>
            <h3 className="text-xl font-black">{p.title}</h3>
            <p className="line-clamp-4 text-[15px] leading-snug font-medium text-muted dark:text-muted-dark">
              {p.description}
            </p>
            {p.techs.length > 0 && (
              <ul className="flex flex-wrap gap-1.5 text-[12.5px] font-bold text-muted dark:text-muted-dark">
                {p.techs.slice(0, 4).map((tech) => (
                  <li
                    key={tech}
                    className="rounded-md border border-line px-2 py-0.5 dark:border-line-dark"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            )}
            {p.demoUrl && (
              <a
                href={p.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto pt-1 font-extrabold text-brand-strong hover:underline dark:text-brand"
              >
                {t("landing.visit")} →
              </a>
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
}

// Las tecnologías marcadas con experiencia en el panel, agrupadas como en el CV.
function Stack() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const groups = groupTechs(useTechs(), lang);
  if (groups.length === 0) return null;

  return (
    <Section className="mt-14">
      <h2 className={`mb-5 ${sectionTitle}`}>{t("landing.stack")}</h2>
      <dl className="grid gap-5 min-[600px]:grid-cols-2 min-[1000px]:grid-cols-4">
        {groups.map((g) => (
          <div key={g.title}>
            <dt className="mb-1.5 text-[13px] font-black tracking-widest text-brand-strong uppercase dark:text-brand">
              {g.title}
            </dt>
            <dd className="text-[15px] leading-snug font-semibold">{g.names.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

export default function Landing() {
  const cvUrl = useCvUrl();
  const { to } = useLang();
  const { t } = useTranslation();
  const L = useLanding();

  const cvButton = cvUrl && (
    <a
      href={cvUrl}
      target="_blank"
      rel="noopener noreferrer"
      download="CV-HernandoRey.pdf"
      className={buttonPrimary}
    >
      <LuDownload className="size-4" aria-hidden="true" />
      {t("landing.cv")}
    </a>
  );
  const mailButton = (
    <MailLink className={buttonSecondary}>
      <LuMail className="size-4" aria-hidden="true" />
      {t("landing.contact")}
    </MailLink>
  );
  const linkButton = "inline-flex h-11 items-center gap-2 rounded-xl bg-chip px-4 text-[15px] font-extrabold transition hover:text-brand-strong dark:bg-chip-dark dark:hover:text-brand";

  return (
    <Page>
      {/* Presentación: quién soy, si estoy disponible y cómo contactarme. */}
      <Section
        as="header"
        className="flex flex-col gap-10 min-[992px]:flex-row min-[992px]:items-start min-[992px]:justify-between"
      >
        <div className="flex min-w-0 flex-1 flex-col items-center gap-4 text-center min-[992px]:items-start min-[992px]:text-left">
          {/* Quien lee "Disponible" quiere escribir: el aviso abre el correo. */}
          {L.available && (
            <MailLink
              title={`${t("landing.contact")}: ${EMAIL}`}
              className="inline-flex items-center gap-2 rounded-full bg-green-600/13 px-3.5 py-1.5 text-sm font-extrabold transition-colors hover:bg-green-600/22 dark:bg-green-400/13 dark:hover:bg-green-400/22"
            >
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-green-600 ring-4 ring-green-600/25 dark:bg-green-400 dark:ring-green-400/25" />
              {L.available}
            </MailLink>
          )}
          <div>
            <p className="text-2xl font-bold">
              <RevealText>{L.hello}</RevealText>
            </p>
            <h1 className="text-[clamp(2.6rem,8vw,4.75rem)] leading-none font-black text-brand-strong dark:text-brand">
              <RevealText delay={2}>Hernando Rey</RevealText>
            </h1>
            <p className="mt-3 text-[1.6rem] leading-tight font-extrabold">
              <RevealText delay={4}>{L.role}</RevealText>
            </p>
            {L.tagline && (
              <p className="mt-1.5 text-[15px] font-semibold text-muted dark:text-muted-dark min-[600px]:text-[17px]">
                {L.tagline}
              </p>
            )}
          </div>

          <div className={`flex max-w-[62ch] flex-col gap-3 ${bodyText}`}>
            {L.what && (
              <p>
                <Rich text={L.what} />
              </p>
            )}
            {L.production && (
              <p>
                <Rich text={L.production} />
              </p>
            )}
          </div>

          <div className="mt-1 flex flex-wrap justify-center gap-3 min-[992px]:justify-start">
            {cvButton}
            {mailButton}
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className={linkButton}>
              <FaLinkedin className="size-4" aria-hidden="true" />
              LinkedIn
            </a>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className={linkButton}>
              <FaGithub className="size-4" aria-hidden="true" />
              GitHub
            </a>
          </div>
          {/* La línea personal (aficiones), discreta y al final de la presentación. */}
          {L.hobbies && (
            <p className="max-w-[62ch] border-t border-line pt-4 text-[15px] leading-snug font-medium text-muted dark:border-line-dark dark:text-muted-dark">
              {L.hobbies}
            </p>
          )}
        </div>

        {/* Las cifras, en un cuadro aparte a la derecha (debajo en pantallas chicas). */}
        {L.stats.length > 0 && (
          <aside
            aria-label={t("landing.delivered")}
            className="w-full shrink-0 rounded-2xl border border-line bg-card p-6 dark:border-line-dark dark:bg-card-dark min-[992px]:w-[320px]"
          >
            <p className="mb-4 text-[13px] font-black tracking-widest text-muted uppercase dark:text-muted-dark">
              {t("landing.delivered")}
            </p>
            <ul className="flex flex-col">
              {L.stats.map(({ value, label }) => (
                <li
                  key={label}
                  className="border-b border-line py-4 first:pt-0 last:border-b-0 last:pb-0 dark:border-line-dark"
                >
                  <Link to={to("/proyectos")} className="block">
                    <span className="block text-[2.6rem] leading-none font-black text-brand-strong tabular-nums dark:text-brand">
                      {value}
                    </span>
                    <span className="mt-1 block text-[15px] leading-snug font-bold">{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </Section>

      <FeaturedProjects />
      <Stack />

      {/* Cierre: una última invitación a escribir. */}
      <Section className="mt-14">
        <div className="flex flex-col gap-5 rounded-3xl bg-brand-strong p-7 text-white min-[700px]:flex-row min-[700px]:items-center min-[700px]:justify-between min-[700px]:p-10">
          <div>
            <h2 className="text-[1.8rem] leading-tight font-black min-[901px]:text-[2.3rem]">
              {t("landing.ctaTitle")}
            </h2>
            <p className="mt-2 text-lg font-semibold opacity-90">{t("landing.ctaText")}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <MailLink className="inline-flex h-11 items-center gap-2 rounded-xl bg-ink px-5 text-[15px] font-extrabold text-white transition hover:brightness-125 dark:bg-ink-dark dark:text-surface-dark">
              {EMAIL}
            </MailLink>
            <Link
              to={to("/cv")}
              className="inline-flex h-11 items-center gap-2 rounded-xl border-[1.5px] border-white px-5 text-[15px] font-extrabold transition hover:bg-white/15"
            >
              {t("landing.viewCv")}
              <LuArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Section>

      <Divider className="mt-12 mb-11 min-[900px]:mb-15" />
      {/* En el celular, espacio extra para que los íconos no queden pegados a la barra fija de abajo. */}
      <div className="pb-20 min-[993px]:pb-0">
        <SocialMedia />
      </div>

      {/* Solo en el celular: el contacto queda fijo sobre la barra de abajo. */}
      <div className="fixed inset-x-0 bottom-[calc(52px+env(safe-area-inset-bottom))] z-[999] flex gap-2 border-t border-line bg-surface/95 p-2 backdrop-blur dark:border-line-dark dark:bg-surface-dark/95 min-[993px]:hidden print:hidden [&>a]:flex-1 [&>a]:px-3 [&>a]:whitespace-nowrap">
        {cvButton}
        {mailButton}
      </div>
    </Page>
  );
}
