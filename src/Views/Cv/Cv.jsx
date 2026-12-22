import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { LuDownload } from "react-icons/lu";
import { Page, Section, bodyText, buttonPrimary } from "../../Components/Layout/Layout";
import SocialMedia from "../../Components/SocialMedia/SocialMedia";
import useCvData from "../../hooks/useCvData";
import useCvUrl from "../../hooks/useCvUrl";
import useTechs from "../../hooks/useTechs";
import { skillLines } from "../../content/techStore";
import { safeUrl } from "../../utils/safeUrl";
import { fullName, noProtocol, prettyPhone } from "../../utils/cvFormat";
import { useLang } from "../../i18n/lang";

// "Proyecto: descripción" → lo de antes de los dos puntos va en negrita.
function Lead({ text }) {
  const i = text.indexOf(": ");
  if (i === -1) return text;
  return (
    <>
      <strong className="font-black">{text.slice(0, i + 1)}</strong>
      {text.slice(i + 1)}
    </>
  );
}

function Block({ title, children }) {
  return (
    <section className="mt-10 print:mt-6 print:break-inside-avoid">
      <h2 className="border-b-2 border-line pb-2 text-sm font-black tracking-widest text-brand-strong uppercase dark:border-line-dark dark:text-brand">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

// El mismo CV del PDF, como página web (/cv y /en/cv). Lee los mismos datos del
// panel, así que siempre está al día sin volver a generar el PDF.
export default function Cv() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const r = useCvData();
  const cvUrl = useCvUrl();
  const techs = useTechs();
  const skills = skillLines(techs, lang);
  const name = fullName(r.firstName, r.lastName);

  useEffect(() => {
    const previous = document.title;
    document.title = t("cv.title");
    return () => {
      document.title = previous;
    };
  }, [t]);

  return (
    <Page>
      <Section as="main" className="max-w-4xl pb-6">
        <header className="border-b-[3px] border-brand pb-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-[2.4rem] leading-[1.05] font-black min-[901px]:text-5xl">
                {name}
              </h1>
              <p className="mt-1 text-xl font-bold text-brand-strong dark:text-brand">
                {r.jobTitle}
              </p>
            </div>
            {cvUrl && (
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                download="CV-HernandoRey.pdf"
                className={`${buttonPrimary} print:hidden`}
              >
                <LuDownload className="size-4" aria-hidden="true" />
                {t("cv.download")}
              </a>
            )}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[15px] font-semibold text-muted dark:text-muted-dark">
            {r.address && <li>{r.address}</li>}
            {r.email && (
              <li>
                <a href={`mailto:${r.email}`} className="hover:text-brand-strong dark:hover:text-brand">
                  {r.email}
                </a>
              </li>
            )}
            {r.phone && (
              <li>
                <a href={`tel:${r.phone}`} className="hover:text-brand-strong dark:hover:text-brand">
                  {prettyPhone(r.phone)}
                </a>
              </li>
            )}
            {r.links.map((l) => {
              const href = safeUrl(l.link);
              return (
                href && (
                  <li key={l.link}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-brand-strong dark:hover:text-brand"
                    >
                      {noProtocol(l.link)}
                    </a>
                  </li>
                )
              );
            })}
          </ul>
        </header>

        {r.professionalSummary && (
          <Block title={r.ui.about}>
            <p className={bodyText}>{r.professionalSummary}</p>
          </Block>
        )}

        {r.employmentHistory.length > 0 && (
          <Block title={r.ui.experience}>
            <div className="flex flex-col gap-7">
              {r.employmentHistory.map((job) => (
                <article key={`${job.jobTitle}-${job.startDate}`} className="print:break-inside-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="text-lg font-black">
                      {job.jobTitle} · {job.employer}
                    </h3>
                    <p className="text-sm font-bold text-muted dark:text-muted-dark">
                      {job.startDate} – {job.endDate}
                    </p>
                  </div>
                  <ul className={`mt-2 flex list-disc flex-col gap-1.5 pl-5 ${bodyText}`}>
                    {job.achievements.map((text) => (
                      <li key={text}>
                        <Lead text={text} />
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </Block>
        )}

        {r.education.length > 0 && (
          <Block title={r.ui.education}>
            <ul className="flex flex-col gap-2">
              {r.education.map((e) => (
                <li key={e.degree} className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="font-black">
                    {e.degree}, <span className="font-semibold">{e.school}</span>
                  </span>
                  <span className="text-sm font-bold text-muted dark:text-muted-dark">
                    {e.graduationDate}
                  </span>
                </li>
              ))}
            </ul>
          </Block>
        )}

        {skills.length > 0 && (
          <Block title={r.ui.skills}>
            <ul className={`flex flex-col gap-1.5 ${bodyText}`}>
              {skills.map((line) => (
                <li key={line}>
                  <Lead text={line} />
                </li>
              ))}
            </ul>
          </Block>
        )}

        {r.projects.length > 0 && (
          <Block title={r.ui.projects}>
            <div className="flex flex-col gap-4">
              {r.projects.map((p) => (
                <article key={p.name} className="print:break-inside-avoid">
                  <h3 className="text-lg font-black">{p.name}</h3>
                  <p className={bodyText}>{p.description}</p>
                </article>
              ))}
            </div>
          </Block>
        )}

        {r.languages.length > 0 && (
          <Block title={r.ui.languages}>
            <p className={bodyText}>{r.languages.join(" · ")}</p>
          </Block>
        )}
      </Section>

      <div className="mt-10 print:hidden">
        <SocialMedia />
      </div>
    </Page>
  );
}
