import { afterEach, describe, expect, it, vi } from "vitest";
import { storagePath, uploadName } from "./storage";

afterEach(() => vi.restoreAllMocks());

describe("storagePath", () => {
  it("saca la ruta interna de la URL de descarga", () => {
    const url =
      "https://firebasestorage.googleapis.com/v0/b/app.appspot.com/o/logos%2F123_foto.png?alt=media&token=abc";
    expect(storagePath(url)).toBe("logos/123_foto.png");
  });

  it("devuelve vacío si la URL no es de Storage", () => {
    expect(storagePath("https://ejemplo.com/foto.png")).toBe("");
  });

  it("devuelve vacío con null o undefined", () => {
    expect(storagePath(null)).toBe("");
    expect(storagePath(undefined)).toBe("");
  });

  it("dos URLs del mismo archivo dan la misma ruta", () => {
    const base = "https://x.googleapis.com/v0/b/app/o/cv%2Fcv.pdf";
    expect(storagePath(`${base}?alt=media&token=1`)).toBe(storagePath(`${base}?alt=media&token=2`));
  });
});

describe("uploadName", () => {
  it("antepone la hora y cambia los caracteres raros por guion bajo", () => {
    vi.spyOn(Date, "now").mockReturnValue(123);
    expect(uploadName({ name: "mi foto (1).png" })).toBe("123_mi_foto_1_.png");
  });

  it("conserva letras, números, punto y guiones", () => {
    vi.spyOn(Date, "now").mockReturnValue(5);
    expect(uploadName({ name: "logo-v2.final.svg" })).toBe("5_logo-v2.final.svg");
  });

  it("dos horas distintas dan nombres distintos", () => {
    const now = vi.spyOn(Date, "now");
    now.mockReturnValueOnce(1).mockReturnValueOnce(2);
    const file = { name: "a.png" };
    expect(uploadName(file)).not.toBe(uploadName(file));
  });
});
