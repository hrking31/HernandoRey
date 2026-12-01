import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { memoryStorage } from "../test/memoryStorage";

vi.mock("firebase/firestore/lite", () => ({
  doc: vi.fn(() => "ref"),
  getDoc: vi.fn(),
  setDoc: vi.fn(),
}));
vi.mock("../Components/Firebase/Firebase", () => ({ db: {} }));

const { getDoc, setDoc } = await import("firebase/firestore/lite");
const { buildResume, cleanData, clone, emptyData, loadCvData, normalizeData, readCachedCvData, saveCvData } =
  await import("./cvStore");

beforeEach(() => vi.stubGlobal("localStorage", memoryStorage()));
afterEach(() => vi.unstubAllGlobals());

describe("clone", () => {
  it("hace una copia independiente", () => {
    const original = { a: { b: [1] } };
    const copy = clone(original);
    copy.a.b.push(2);
    expect(original.a.b).toEqual([1]);
  });
});

describe("emptyData", () => {
  it("trae los títulos de sección en español e inglés", () => {
    expect(emptyData.es.ui.experience).toBe("Experiencia");
    expect(emptyData.en.ui.experience).toBe("Work Experience");
  });

  it("no trae contenido personal", () => {
    expect(emptyData.common.email).toBe("");
    expect(emptyData.es.employmentHistory).toEqual([]);
    expect(emptyData.en.projects).toEqual([]);
  });
});

describe("buildResume", () => {
  const data = normalizeData({
    common: { city: "Barranquilla", country: "Colombia", email: "a@b.co" },
    es: { jobTitle: "Desarrollador" },
    en: { jobTitle: "Developer" },
  });

  it("une los datos comunes con los del idioma", () => {
    const r = buildResume(data, "en");
    expect(r.jobTitle).toBe("Developer");
    expect(r.email).toBe("a@b.co");
    expect(r.ui.about).toBe("About Me");
  });

  it("arma la dirección con ciudad y país", () => {
    expect(buildResume(data, "es").address).toBe("Barranquilla, Colombia");
  });

  it("si falta el país, la dirección es solo la ciudad", () => {
    const sinPais = normalizeData({ common: { city: "Cali" } });
    expect(buildResume(sinPais, "es").address).toBe("Cali");
  });

  it("si faltan ambos, la dirección queda vacía", () => {
    expect(buildResume(emptyData, "es").address).toBe("");
  });
});

describe("normalizeData", () => {
  it("con datos inválidos devuelve la forma vacía, sin compartir referencias", () => {
    for (const bad of [null, undefined, "texto", 5]) {
      const out = normalizeData(bad);
      expect(out).toEqual(emptyData);
      expect(out).not.toBe(emptyData);
    }
  });

  it("completa lo que falta", () => {
    const out = normalizeData({ es: { jobTitle: "Dev" } });
    expect(out.es.jobTitle).toBe("Dev");
    expect(out.en.jobTitle).toBe("");
    expect(out.common.links).toEqual([]);
    expect(out.es.ui.skills).toBe("Habilidades");
  });

  it("mantiene los títulos de sección personalizados y completa el resto", () => {
    const out = normalizeData({ es: { ui: { about: "Sobre mí" } } });
    expect(out.es.ui.about).toBe("Sobre mí");
    expect(out.es.ui.experience).toBe("Experiencia");
  });

  it("convierte en lista vacía lo que debía ser lista", () => {
    const out = normalizeData({
      common: { links: "no" },
      es: { education: null, languages: "x", employmentHistory: {}, projects: 3 },
    });
    expect(out.common.links).toEqual([]);
    expect(out.es.education).toEqual([]);
    expect(out.es.languages).toEqual([]);
    expect(out.es.employmentHistory).toEqual([]);
    expect(out.es.projects).toEqual([]);
  });

  it("conserva las listas correctas", () => {
    const out = normalizeData({ es: { languages: ["Español"] } });
    expect(out.es.languages).toEqual(["Español"]);
  });
});

describe("cleanData", () => {
  const dirty = () => {
    const d = normalizeData({});
    d.common.links = [
      { label: " GitHub ", link: " https://github.com/x " },
      { label: "", link: "https://vacio.com" },
      { label: "Sin enlace", link: "  " },
    ];
    d.es.languages = [" Español ", "", "  "];
    d.es.employmentHistory = [
      { jobTitle: " Dev ", achievements: [" Logro ", "", "  "] },
      { jobTitle: "   ", achievements: ["se descarta"] },
    ];
    d.es.education = [{ degree: "Ing.", school: "U" }, { degree: " ", school: "V" }];
    d.es.projects = [{ name: "App", description: "x" }, { name: "", description: "y" }];
    return d;
  };

  it("limpia y filtra los enlaces", () => {
    expect(cleanData(dirty()).common.links).toEqual([
      { label: "GitHub", link: "https://github.com/x" },
    ]);
  });

  it("limpia idiomas, empleos, estudios y proyectos", () => {
    const out = cleanData(dirty()).es;
    expect(out.languages).toEqual(["Español"]);
    expect(out.employmentHistory).toHaveLength(1);
    expect(out.employmentHistory[0].achievements).toEqual(["Logro"]);
    expect(out.education).toHaveLength(1);
    expect(out.projects).toEqual([{ name: "App", description: "x" }]);
  });

  it("no modifica los datos originales", () => {
    const original = dirty();
    const snapshot = JSON.stringify(original);
    cleanData(original);
    expect(JSON.stringify(original)).toBe(snapshot);
  });

  it("limpia los dos idiomas", () => {
    const d = dirty();
    d.en.languages = ["English ", ""];
    expect(cleanData(d).en.languages).toEqual(["English"]);
  });
});

describe("guardar y leer", () => {
  it("saveCvData guarda los datos limpios en Firestore y en el navegador", async () => {
    setDoc.mockResolvedValue();
    const d = normalizeData({});
    d.es.languages = [" Español ", ""];
    const saved = await saveCvData(d);
    expect(saved.es.languages).toEqual(["Español"]);
    expect(setDoc).toHaveBeenCalledOnce();
    expect(setDoc.mock.calls[0][1].updatedAt).toEqual(expect.any(String));
    expect(readCachedCvData().es.languages).toEqual(["Español"]);
  });

  it("readCachedCvData devuelve null sin copia o con copia dañada", () => {
    expect(readCachedCvData()).toBeNull();
    localStorage.setItem("cvData", "{roto");
    expect(readCachedCvData()).toBeNull();
  });

  it("loadCvData devuelve la forma vacía si no hay documento", async () => {
    getDoc.mockResolvedValue({ exists: () => false });
    expect(await loadCvData(true)).toEqual(emptyData);
  });

  it("loadCvData normaliza lo guardado", async () => {
    getDoc.mockResolvedValue({
      exists: () => true,
      data: () => ({ es: { jobTitle: "Dev" } }),
    });
    const out = await loadCvData(true);
    expect(out.es.jobTitle).toBe("Dev");
    expect(out.en.education).toEqual([]);
  });

  it("si falla la lectura usa la copia del navegador, o la forma vacía", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    getDoc.mockRejectedValue(new Error("sin internet"));
    expect(await loadCvData(true)).toEqual(emptyData);

    localStorage.setItem("cvData", JSON.stringify({ es: { jobTitle: "Copia" } }));
    expect((await loadCvData(true)).es.jobTitle).toBe("Copia");
  });
});
