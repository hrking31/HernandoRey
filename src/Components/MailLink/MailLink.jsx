import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuCheck } from "react-icons/lu";
import { EMAIL } from "../../content/contact";
import { copyText } from "../../utils/clipboard";

// Enlace de correo: al tocarlo abre el programa de correo y, a la vez, copia la
// dirección y avisa "Correo copiado". Una página web no puede saber si el correo
// llegó a abrirse, así que no se copia "solo si falla": se hace siempre. Así,
// quien no tiene programa de correo configurado igual se lleva la dirección.
// Por defecto, al copiar muestra una palomita con "Correo copiado"; copiedContent
// permite poner otra cosa (por ejemplo, solo la palomita en un ícono).
export default function MailLink({ className = "", children, copiedContent, ...props }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleClick = async () => {
    // Sin preventDefault: el enlace mailto sigue su curso normal.
    if (!(await copyText(EMAIL))) return;
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <a href={`mailto:${EMAIL}`} onClick={handleClick} className={className} {...props}>
      {copied ? (
        (copiedContent ?? (
          <>
            <LuCheck className="size-4 shrink-0" aria-hidden="true" />
            {t("social.copied")}
          </>
        ))
      ) : (
        children
      )}
      <span className="sr-only" aria-live="polite">
        {copied ? t("social.copied") : ""}
      </span>
    </a>
  );
}
