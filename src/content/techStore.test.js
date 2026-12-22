import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { memoryStorage } from "../test/memoryStorage";

vi.mock("firebase/firestore/lite", () => ({
  doc: vi.fn(() => "ref"),
  getDoc: vi.fn(),
  setDoc: vi.fn(),
}));
vi.mock("../Components/Firebase/Firebase", () => ({ db: {} }));

const { getDoc, setDoc } = await import("firebase/firestore/lite");
const {
  CATEGORIES,
  groupTechs,
  loadTechs,
  normalizeTechs,
  readCachedTechs,
  saveTechs,
  skillLines,
} = await import("./techStore");

const tech = (patch) => ({
  name: "X",
  path: "",
  image: "",
  color: "",
  page: "",
  pdf: "",
  category: "frontend",
  pdfName: "",
  pdfNameEn: "",
  ...patch,
});

beforeEach(() => vi.stubGlobal("localStorage", memoryStorage()));
afterEach(() => vi.unstubAllGlobals());

describe("normalizeTechs", () => {
  it("devuelve null si no hay lista", () => {
    expect(normalizeTechs(null)).toBeNull();
    expect(normalizeTechs({})).toBeNull();
    expect(normalizeTechs({ items: "texto" })).toBeNull();
  });

  it("quita nombres vacíos y repetidos sin distinguir mayúsculas", () => {
    const list = normalizeTechs({
      items: [{ name: "React" }, { name: "react" }, { name: "  " }, { name: "Vue" }, {}],
    });
    expect(list.map((t) => t.name)).toEqual(["React", "Vue"]);
  });

  it("recorta los espacios del nombre", () => {
    expect(normalizeTechs({ items: [{ name: "  Vite  " }] })[0].name).toBe("Vite");
  });

  it("descarta grupos de página y de PDF que no existen", () => {
    const [t] = normalizeTechs({ items: [{ name: "A", page: "otro", pdf: "nada" }] });
    expect(t.page).toBe("");
    expect(t.pdf).toBe("");
  });

  it("conserva los grupos válidos", () => {
    const [t] = normalizeTechs({ items: [{ name: "A", page: "diario", pdf: "aprendiendo" }] });
    expect(t.page).toBe("diario");
    expect(t.pdf).toBe("aprendiendo");
  });

  it("solo acepta colores de seis dígitos hexadecimales", () => {
    const [a, b, c] = normalizeTechs({
      items: [
        { name: "a", color: "#FF8800" },
        { name: "b", color: "rojo" },
        { name: "c", color: "#fff" },
      ],
    });
    expect([a.color, b.color, c.color]).toEqual(["#FF8800", "", ""]);
  });

  it("solo acepta imágenes que sean data:image", () => {
    const [a, b] = normalizeTechs({
      items: [
        { name: "a", image: "data:image/png;base64,AAAA" },
        { name: "b", image: "https://malo.com/x.png" },
      ],
    });
    expect(a.image).toBe("data:image/png;base64,AAAA");
    expect(b.image).toBe("");
  });

  it("usa la primera categoría si falta o es inválida", () => {
    const [a, b] = normalizeTechs({ items: [{ name: "a" }, { name: "b", category: "zzz" }] });
    expect(a.category).toBe(CATEGORIES[0].value);
    expect(b.category).toBe(CATEGORIES[0].value);
  });

  it("ignora valores que no son texto", () => {
    const [t] = normalizeTechs({ items: [{ name: "a", path: 5, pdfName: null }] });
    expect(t.path).toBe("");
    expect(t.pdfName).toBe("");
  });
});

describe("skillLines", () => {
  const items = [
    tech({ name: "React", pdf: "experiencia", category: "frontend" }),
    tech({ name: "Tailwind", pdf: "experiencia", category: "frontend", pdfName: "Tailwind CSS" }),
    tech({ name: "Node", pdf: "experiencia", category: "backend" }),
    tech({ name: "Gemini", pdf: "experiencia", category: "ia", pdfNameEn: "Gemini API" }),
    tech({ name: "Rust", pdf: "aprendiendo" }),
    tech({ name: "Oculta", pdf: "" }),
  ];

  it("arma un renglón por categoría, en el orden fijo", () => {
    expect(skillLines(items, "es")).toEqual([
      "Frontend: React, Tailwind CSS",
      "Backend y datos: Node",
      "Inteligencia artificial: Gemini",
      "Nociones (en aprendizaje): Rust",
    ]);
  });

  it("en inglés usa los títulos y textos en inglés", () => {
    expect(skillLines(items, "en")).toEqual([
      "Frontend: React, Tailwind CSS",
      "Backend & data: Node",
      "Artificial intelligence: Gemini API",
      "Familiar with (learning): Rust",
    ]);
  });

  it("una tecnología sin PDF no aparece", () => {
    expect(skillLines(items, "es").join(" ")).not.toContain("Oculta");
  });

  it("un idioma desconocido usa español", () => {
    expect(skillLines(items, "fr")).toEqual(skillLines(items, "es"));
  });

  it("sin tecnologías no hay renglones", () => {
    expect(skillLines([], "es")).toEqual([]);
  });

  it("omite las categorías vacías", () => {
    const lines = skillLines([tech({ name: "ESP32", pdf: "experiencia", category: "iot" })], "es");
    expect(lines).toEqual(["IoT y electrónica: ESP32"]);
  });
});

describe("guardar y leer", () => {
  it("saveTechs limpia la lista, la guarda en Firestore y en el navegador", async () => {
    setDoc.mockResolvedValue();
    const saved = await saveTechs([{ name: " Go " }, { name: "go" }]);
    expect(saved.map((t) => t.name)).toEqual(["Go"]);
    expect(setDoc).toHaveBeenCalledOnce();
    expect(setDoc.mock.calls[0][1].items).toEqual(saved);
    expect(readCachedTechs().map((t) => t.name)).toEqual(["Go"]);
  });

  it("readCachedTechs devuelve null si no hay copia o está dañada", () => {
    expect(readCachedTechs()).toBeNull();
    localStorage.setItem("techData", "{no es json");
    expect(readCachedTechs()).toBeNull();
  });

  it("readCachedTechs devuelve null si el navegador bloquea el almacenamiento", () => {
    vi.stubGlobal("localStorage", memoryStorage({ broken: true }));
    expect(readCachedTechs()).toBeNull();
  });

  it("saveTechs no falla si no puede guardar la copia en el navegador", async () => {
    vi.stubGlobal("localStorage", memoryStorage({ broken: true }));
    setDoc.mockResolvedValue();
    await expect(saveTechs([{ name: "A" }])).resolves.toHaveLength(1);
  });
});

describe("loadTechs", () => {
  it("devuelve null si todavía no hay nada guardado", async () => {
    getDoc.mockResolvedValue({ exists: () => false });
    expect(await loadTechs(true)).toBeNull();
  });

  it("devuelve la lista guardada y deja copia en el navegador", async () => {
    getDoc.mockResolvedValue({ exists: () => true, data: () => ({ items: [{ name: "Vue" }] }) });
    expect((await loadTechs(true)).map((t) => t.name)).toEqual(["Vue"]);
    expect(readCachedTechs().map((t) => t.name)).toEqual(["Vue"]);
  });

  it("no vuelve a leer si ya tiene la lista, salvo que se pida fresca", async () => {
    getDoc.mockResolvedValue({ exists: () => true, data: () => ({ items: [] }) });
    await loadTechs(true);
    await loadTechs();
    expect(getDoc).toHaveBeenCalledOnce();
    await loadTechs(true);
    expect(getDoc).toHaveBeenCalledTimes(2);
  });

  it("si falla la lectura usa la copia del navegador", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    localStorage.setItem("techData", JSON.stringify({ items: [{ name: "Copia" }] }));
    getDoc.mockRejectedValue(new Error("sin internet"));
    expect((await loadTechs(true)).map((t) => t.name)).toEqual(["Copia"]);
  });
});

describe("groupTechs", () => {
  const items = [
    tech({ name: "React", pdf: "experiencia", category: "frontend" }),
    tech({ name: "Firebase", pdf: "experiencia", category: "backend" }),
    tech({ name: "Vite", pdf: "experiencia", category: "frontend" }),
    tech({ name: "Docker", pdf: "aprendiendo", category: "pruebas" }),
    tech({ name: "Figma", pdf: "", category: "frontend" }),
  ];

  it("agrupa por categoría, en el orden del CV, y deja fuera lo que no es experiencia", () => {
    expect(groupTechs(items, "es")).toEqual([
      { title: "Frontend", names: ["React", "Vite"] },
      { title: "Backend y datos", names: ["Firebase"] },
    ]);
  });

  it("pone los títulos en el idioma de la página", () => {
    expect(groupTechs(items, "en").map((g) => g.title)).toEqual(["Frontend", "Backend & data"]);
  });

  it("sin tecnologías con experiencia no hay grupos", () => {
    expect(groupTechs([], "es")).toEqual([]);
    expect(groupTechs([tech({ name: "Docker", pdf: "aprendiendo" })], "es")).toEqual([]);
  });
});
