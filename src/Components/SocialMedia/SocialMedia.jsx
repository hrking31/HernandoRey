import { useTranslation } from "react-i18next";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { LuCheck, LuMail } from "react-icons/lu";
import MailLink from "../MailLink/MailLink";
import { EMAIL, GITHUB, LINKEDIN } from "../../content/contact";

const iconClass =
  "flex size-11 items-center justify-center rounded-full bg-black/10 text-ink transition duration-200 hover:scale-110 hover:text-white dark:bg-white/20 dark:text-ink-dark";

export default function SocialMedia() {
  const { t } = useTranslation();

  return (
    // El margen inferior deja libre la barra de navegación, que en móvil va abajo.
    <div className="flex justify-center gap-6 pb-28 lg:pb-14">
      <a
        href={GITHUB}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("social.github")}
        title="GitHub"
        className={`${iconClass} hover:bg-[#171515]`}
      >
        <FaGithub className="size-5" />
      </a>
      <a
        href={LINKEDIN}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("social.linkedin")}
        title="LinkedIn"
        className={`${iconClass} hover:bg-[#0a66c2]`}
      >
        <FaLinkedin className="size-5" />
      </a>
      {/* Abre el correo y copia la dirección; al copiar, el ícono cambia a una palomita. */}
      <MailLink
        aria-label={t("social.mail", { email: EMAIL })}
        title={EMAIL}
        className={`${iconClass} hover:bg-[#ea4335]`}
        copiedContent={<LuCheck className="size-5" aria-hidden="true" />}
      >
        <LuMail className="size-5" />
      </MailLink>
    </div>
  );
}
