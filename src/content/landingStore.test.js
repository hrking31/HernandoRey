import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { memoryStorage } from "../test/memoryStorage";

vi.mock("firebase/firestore/lite", () => ({
  doc: vi.fn(() => "ref"),
  getDoc: vi.fn(),
  setDoc: vi.fn(),
}));
vi.mock("../Components/Firebase/Firebase", () => ({ db: {} }));

const { getDoc, setDoc } = await import("firebase/firestore/lite");
const { cleanLanding, emptyLanding, loadLanding, normalizeLanding, readCachedLanding, saveLanding } =
  await import("./landingStore");

beforeEach(() => vi.stubGlobal("localStorage", memoryStorage()));
afterEach(() => vi.unstubAllGlobals());

describe("normalizeLanding", () => {
  it("devuelve null si no es un objeto", () => {
    expect(normalizeLanding(null)).toBeNull();
    expect(normalizeLanding("x")).toBeNull();
    expect(normalizeLanding(undefined)).toBeNull();
  });

  it("deja los dos idiomas con todos sus campos", () => {
    const out = normalizeLanding({ es: { hello: "Hola" } });
    expect(out.es.hello).toBe("Hola");
    expect(out.es.role).toBe("");
    expect(out.en.hello).toBe("");
    expect(out.en.stats).toEqual([]);
  });

  it("convierte en texto vacío lo que no es texto", () => {
    expect(normalizeLanding({ es: { hello: 5, role: null } }).es.hello).toBe("");
  });

  it("completa las cifras que vienen incompletas", () => {
    const out = normalizeLanding({ es: { stats: [{ value: "9" }, null] } });
    expect(out.es.stats).toEqual([
      { value: "9", label: "" },
      { value: "", label: "" },
    ]);
  });

  it("ignora cifras que no son lista", () => {
    expect(normalizeLanding({ es: { stats: "x" } }).es.stats).toEqual([]);
  });
});

describe("emptyLanding", () => {
  it("tiene textos vacíos en los dos idiomas", () => {
    expect(emptyLanding.es.hello).toBe("");
    expect(emptyLanding.en.hello).toBe("");
  });
});

describe("cleanLanding", () => {
  it("recorta espacios en los textos", () => {
    const out = cleanLanding({ es: { hello: "  Hola  " }, en: {} });
    expect(out.es.hello).toBe("Hola");
  });

  it("quita las cifras a las que les falta valor o texto", () => {
    const out = cleanLanding({
      es: {
        stats: [
          { value: " +2.600 ", label: " pruebas " },
          { value: "5", label: "" },
          { value: "", label: "x" },
        ],
      },
      en: {},
    });
    expect(out.es.stats).toEqual([{ value: "+2.600", label: "pruebas" }]);
  });

  it("devuelve los dos idiomas aunque falte uno", () => {
    const out = cleanLanding({ es: { hello: "Hola" } });
    expect(Object.keys(out)).toEqual(["es", "en"]);
    expect(out.en.hello).toBe("");
  });
});

describe("guardar y leer", () => {
  it("saveLanding guarda lo limpio en Firestore y en el navegador", async () => {
    setDoc.mockResolvedValue();
    const saved = await saveLanding({ es: { hello: " Hola " }, en: {} });
    expect(saved.es.hello).toBe("Hola");
    expect(setDoc).toHaveBeenCalledOnce();
    expect(readCachedLanding().es.hello).toBe("Hola");
  });

  it("readCachedLanding devuelve null sin copia o con copia dañada", () => {
    expect(readCachedLanding()).toBeNull();
    localStorage.setItem("landingData", "no-json");
    expect(readCachedLanding()).toBeNull();
  });

  it("loadLanding devuelve null si no hay documento", async () => {
    getDoc.mockResolvedValue({ exists: () => false });
    expect(await loadLanding(true)).toBeNull();
  });

  it("loadLanding devuelve los textos guardados", async () => {
    getDoc.mockResolvedValue({ exists: () => true, data: () => ({ es: { hello: "Hola" } }) });
    expect((await loadLanding(true)).es.hello).toBe("Hola");
  });

  it("si falla la lectura usa la copia del navegador", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    localStorage.setItem("landingData", JSON.stringify({ es: { hello: "Copia" } }));
    getDoc.mockRejectedValue(new Error("sin internet"));
    expect((await loadLanding(true)).es.hello).toBe("Copia");
  });
});
