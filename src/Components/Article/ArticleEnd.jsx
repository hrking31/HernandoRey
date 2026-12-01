import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { buttonPrimary, buttonSecondary } from "../Layout/Layout";
import { EMAIL, LINKEDIN } from "../SocialMedia/SocialMedia";
import { inLang, loadProjects, readCachedProjects } from "../../utils/projects";
import { useLang } from "../../i18n/lang";

function Box({ eyebrow, title, children }) {
  return (
    <div className="flex flex-col gap-2.5 rounded-2xl border border-line bg-card p-5.5 dark:border-line-dark dark:bg-card-dark">
      <p className="text-xs font-extrabold tracking-[.08em] text-brand-strong uppercase dark:text-brand">
        {eyebrow}
      </p>
      <h3 className="text-xl font-black">{title}</h3>
      {children}
    </div>
  );
}

// Final del artículo: quien llega hasta aquí tiene a dónde seguir. El proyecto
// relacionado es el que tiene en el panel el enlace a este artículo.
export default function ArticleEnd({ slug }) {
  const { t } = useTranslation();
  const { to, lang } = useLang();
  const [found, setFound] = useState(null);
  const related = found && inLang(found, lang);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const show = (list) => {
      const match = list.find((p) =>
        p.blogUrl.toLowerCase().replace(/\/+$/, "").endsWith(`/blog/${slug}`)
      );
      setFound(match ?? null);
    };
    // Primero la copia del navegador y luego lo último de Firestore.
    show(readCachedProjects() ?? []);
    loadProjects()
      .then((list) => active && show(list))
      .catch(() => {
        // Sin conexión queda la copia; si no hay, se muestra solo el contacto.
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const copy = async () => {
    await navigator.clipboard.writeText(EMAIL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="mt-12 grid gap-4.5 min-[800px]:grid-cols-2">
      <Box eyebrow={t("post.helped")} title={t("post.write")}>
        <p className="font-semibold text-muted dark:text-muted-dark">{t("post.writeText")}</p>
        <p className="font-extrabold select-all">{EMAIL}</p>
        <div className="mt-auto flex flex-wrap gap-3 pt-1">
          <button type="button" onClick={copy} className={buttonPrimary}>
            {copied ? t("post.copied") : t("post.copy")}
          </button>
          <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className={buttonSecondary}>
            LinkedIn
          </a>
        </div>
      </Box>

      {related && (
        <Box eyebrow={t("post.related")} title={related.title}>
          {related.description && (
            <p className="font-semibold text-muted dark:text-muted-dark">{related.description}</p>
          )}
          <div className="mt-auto flex flex-wrap gap-3 pt-1">
            <Link to={to("/proyectos")} className={buttonPrimary}>
              {t("post.seeProject")}
            </Link>
            {related.repoUrl && (
              <a href={related.repoUrl} target="_blank" rel="noopener noreferrer" className={buttonSecondary}>
                {t("post.code")}
              </a>
            )}
          </div>
        </Box>
      )}
    </section>
  );
}
