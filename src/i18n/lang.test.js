import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { memoryStorage } from "../test/memoryStorage";
import {
  hasLangChoice,
  isSpanishOnly,
  langFromPath,
  localizePath,
  saveLangChoice,
  switchLangPath,
} from "./lang";

afterEach(() => vi.unstubAllGlobals());

describe("langFromPath", () => {
  it("detecta inglés por el prefijo /en", () => {
    expect(langFromPath("/en")).toBe("en");
    expect(langFromPath("/en/blog")).toBe("en");
  });

  it("usa español en el resto", () => {
    expect(langFromPath("/")).toBe("es");
    expect(langFromPath("/blog")).toBe("es");
  });

  it("no confunde rutas que solo empiezan con las letras en", () => {
    expect(langFromPath("/english")).toBe("es");
    expect(langFromPath("/entrada")).toBe("es");
  });
});

describe("isSpanishOnly", () => {
  it("marca el panel y el ingreso", () => {
    expect(isSpanishOnly("/admin")).toBe(true);
    expect(isSpanishOnly("/signin")).toBe(true);
  });

  it("no marca las páginas públicas", () => {
    expect(isSpanishOnly("/blog")).toBe(false);
    expect(isSpanishOnly("/")).toBe(false);
  });
});

describe("localizePath", () => {
  it("deja igual la ruta en español", () => {
    expect(localizePath("/hola", "es")).toBe("/hola");
  });

  it("agrega /en en inglés", () => {
    expect(localizePath("/hola", "en")).toBe("/en/hola");
  });

  it("la portada en inglés es /en", () => {
    expect(localizePath("/", "en")).toBe("/en");
  });
});

describe("switchLangPath", () => {
  it("pasa de inglés a español", () => {
    expect(switchLangPath("/en/blog", "es")).toBe("/blog");
    expect(switchLangPath("/en", "es")).toBe("/");
  });

  it("pasa de español a inglés", () => {
    expect(switchLangPath("/blog", "en")).toBe("/en/blog");
    expect(switchLangPath("/", "en")).toBe("/en");
  });

  it("no cambia nada si ya está en ese idioma", () => {
    expect(switchLangPath("/blog", "es")).toBe("/blog");
    expect(switchLangPath("/en/blog", "en")).toBe("/en/blog");
  });
});

describe("elección de idioma guardada", () => {
  beforeEach(() => vi.stubGlobal("localStorage", memoryStorage()));

  it("al inicio no hay elección", () => {
    expect(hasLangChoice()).toBe(false);
  });

  it("después de guardar sí la hay", () => {
    saveLangChoice("en");
    expect(hasLangChoice()).toBe(true);
    expect(localStorage.getItem("lang")).toBe("en");
  });

  it("no falla si el navegador bloquea el almacenamiento", () => {
    vi.stubGlobal("localStorage", memoryStorage({ broken: true }));
    expect(() => saveLangChoice("en")).not.toThrow();
    expect(hasLangChoice()).toBe(false);
  });
});
