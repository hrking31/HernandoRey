import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { memoryStorage } from "../test/memoryStorage";

vi.mock("firebase/firestore/lite", () => ({
  collection: vi.fn(() => "coleccion"),
  getDocs: vi.fn(),
}));
vi.mock("../Components/Firebase/Firebase", () => ({ db: {} }));

const { getDocs } = await import("firebase/firestore/lite");
const { inLang, loadProjects, readCachedProjects } = await import("./projects");

const fakeDoc = (id, data) => ({ id, data: () => data });

beforeEach(() => vi.stubGlobal("localStorage", memoryStorage()));
afterEach(() => vi.unstubAllGlobals());

describe("loadProjects", () => {
  it("traduce cada documento al formato de la tarjeta", async () => {
    getDocs.mockResolvedValue({
      docs: [
        fakeDoc("p1", {
          order: 1,
          text: "Ferrequipos",
          subtext: "Tienda",
          href: "https://ferrequipos.com",
          repoUrl: "https://github.com/x/y",
          techs: "React, Firebase",
          highlights: "Logro 1\nLogro 2",
          featured: 1,
          client: true,
          textEn: "Hardware store",
        }),
      ],
    });
    const [p] = await loadProjects();
    expect(p).toMatchObject({
      id: "p1",
      title: "Ferrequipos",
      description: "Tienda",
      demoUrl: "https://ferrequipos.com",
      repoUrl: "https://github.com/x/y",
      techs: ["React", "Firebase"],
      highlights: ["Logro 1", "Logro 2"],
      featured: true,
      client: true,
    });
    expect(p.en.title).toBe("Hardware store");
    expect(p.en.description).toBe("");
  });

  it("descarta enlaces peligrosos", async () => {
    getDocs.mockResolvedValue({
      docs: [fakeDoc("p", { href: "javascript:alert(1)", imageUrl: "data:text/html,x", blogUrl: "/blog/a" })],
    });
    const [p] = await loadProjects();
    expect(p.demoUrl).toBe("");
    expect(p.image).toBe("");
    expect(p.blogUrl).toBe("/blog/a");
  });

  it("ordena por el número del panel", async () => {
    getDocs.mockResolvedValue({
      docs: [fakeDoc("c", { order: 3 }), fakeDoc("a", { order: 1 }), fakeDoc("b", { order: 2 })],
    });
    expect((await loadProjects()).map((p) => p.id)).toEqual(["a", "b", "c"]);
  });

  it("un documento sin campos queda con valores vacíos", async () => {
    getDocs.mockResolvedValue({ docs: [fakeDoc("vacio", {})] });
    const [p] = await loadProjects();
    expect(p).toMatchObject({ title: "", techs: [], highlights: [], featured: false, client: false, order: 0 });
  });

  it("deja copia en el navegador", async () => {
    getDocs.mockResolvedValue({ docs: [fakeDoc("a", { text: "A" })] });
    await loadProjects();
    expect(readCachedProjects()[0].title).toBe("A");
  });
});

describe("readCachedProjects", () => {
  it("devuelve null sin copia, con copia dañada o que no es lista", () => {
    expect(readCachedProjects()).toBeNull();
    localStorage.setItem("projectsData:1", "roto");
    expect(readCachedProjects()).toBeNull();
    localStorage.setItem("projectsData:1", JSON.stringify({ a: 1 }));
    expect(readCachedProjects()).toBeNull();
  });
});

describe("inLang", () => {
  const project = {
    title: "Título",
    description: "Descripción",
    highlights: ["Uno"],
    en: { title: "Title", description: "", highlights: [] },
  };

  it("en español devuelve el proyecto tal cual", () => {
    expect(inLang(project, "es")).toBe(project);
  });

  it("en inglés usa los textos en inglés que existan", () => {
    expect(inLang(project, "en").title).toBe("Title");
  });

  it("en inglés conserva el español de lo que está vacío", () => {
    const out = inLang(project, "en");
    expect(out.description).toBe("Descripción");
    expect(out.highlights).toEqual(["Uno"]);
  });

  it("usa los logros en inglés si los hay", () => {
    const out = inLang({ ...project, en: { ...project.en, highlights: ["One"] } }, "en");
    expect(out.highlights).toEqual(["One"]);
  });
});
