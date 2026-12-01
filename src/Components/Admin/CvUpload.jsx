import { useState } from "react";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { doc, setDoc } from "firebase/firestore/lite";
import { LuFileText } from "react-icons/lu";
import { db } from "../Firebase/Firebase";
import { storage } from "../Firebase/storage";
import { useCvUrls } from "../../hooks/useCvUrl";
import { loadCvData } from "../../content/cvStore";
import { loadTechs, skillLines } from "../../content/techStore";
import { useToast } from "./feedback";
import { Button, Plegable } from "./ui";

// Los dos CV. El botón "Descargar CV" del sitio baja el del idioma de la
// página (config/cv: url y urlEn). Cada archivo tiene su regla en storage.rules.
const SLOTS = [
  {
    lang: "es",
    title: "CV en español",
    hint: "",
    file: "CV-HernandoRey.pdf",
    field: "url",
    name: "CV",
  },
  {
    lang: "en",
    title: "CV en inglés (resume)",
    hint: "Mientras no lo generes, en inglés se descarga el de español.",
    file: "RESUME-HernandoRey.pdf",
    field: "urlEn",
    name: "RESUME",
  },
];

const viewClass =
  "inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-bold text-brand-strong underline underline-offset-4 dark:text-brand";

function CvSlot({ slot, currentUrl }) {
  const [uploadedUrl, setUploadedUrl] = useState("");
  const [generating, setGenerating] = useState(false);
  const toast = useToast();
  const cvUrl = uploadedUrl || currentUrl;

  // Sube el PDF recién generado a la ranura de este idioma, guarda su enlace
  // en config/cv y avisa. El aviso sale cuando termina todo el proceso.
  const publish = async (pdfFile) => {
    try {
      const cvRef = ref(storage, slot.file);
      await uploadBytes(cvRef, pdfFile, {
        contentType: "application/pdf",
        contentDisposition: `attachment; filename=${slot.file}`,
      });
      const url = await getDownloadURL(cvRef);
      // merge: guarda solo este enlace sin borrar el del otro idioma.
      await setDoc(
        doc(db, "config", "cv"),
        { [slot.field]: url, updatedAt: new Date().toISOString() },
        { merge: true }
      );
      setUploadedUrl(url);
      toast(`${slot.name} actualizado`);
      return true;
    } catch (error) {
      console.error(`Error al subir el ${slot.name}:`, error);
      toast(`No se pudo subir el ${slot.name}`, "error");
      return false;
    }
  };

  // Arma el PDF ATS en el navegador con lo guardado desde este panel: datos del
  // CV (config/cvData) y habilidades (config/tecnologias). La librería se
  // descarga solo al pulsar el botón (import dinámico).
  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const [{ pdf }, { default: CvDocument }, data, techs] = await Promise.all([
        import("@react-pdf/renderer"),
        import("./CvDocument"),
        loadCvData(true),
        loadTechs(true),
      ]);
      const skills = skillLines(techs ?? [], slot.lang);
      const blob = await pdf(<CvDocument lang={slot.lang} data={data} skills={skills} />).toBlob();
      await publish(blob);
    } catch (error) {
      console.error(`Error al generar el ${slot.name}:`, error);
      toast(`No se pudo generar el ${slot.name}`, "error");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div>
      <h3 className={`font-black ${slot.hint ? "" : "mb-3"}`}>{slot.title}</h3>
      {slot.hint && <p className="mb-3 text-sm text-muted dark:text-muted-dark">{slot.hint}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={handleGenerate} disabled={generating}>
          <LuFileText aria-hidden="true" className="size-4" />
          {generating ? "Generando…" : "Generar PDF ATS"}
        </Button>
        {/* Mismo botón en los dos; si ese CV aún no existe, avisa en vez de abrir. */}
        {cvUrl ? (
          <a href={cvUrl} target="_blank" rel="noopener noreferrer" className={viewClass}>
            <LuFileText aria-hidden="true" className="size-4" />
            Ver PDF publicado
          </a>
        ) : (
          <button type="button" onClick={() => toast(`No hay ${slot.name} cargado`, "error")} className={viewClass}>
            <LuFileText aria-hidden="true" className="size-4" />
            Ver PDF publicado
          </button>
        )}
      </div>
    </div>
  );
}

export default function CvUpload() {
  const urls = useCvUrls();

  return (
    <Plegable title="CV Hernando Rey" en={["pdf"]}>
      <div className="grid gap-6">
        {SLOTS.map((slot) => (
          <CvSlot key={slot.lang} slot={slot} currentUrl={urls[slot.lang]} />
        ))}
      </div>
    </Plegable>
  );
}
