import { describe, expect, it } from "vitest";
import { safeUrl } from "./safeUrl";

describe("safeUrl", () => {
  it("deja pasar direcciones https y http", () => {
    expect(safeUrl("https://hernandorey.com/blog")).toBe("https://hernandorey.com/blog");
    expect(safeUrl("http://ejemplo.com")).toBe("http://ejemplo.com");
  });

  it("deja pasar rutas internas del sitio", () => {
    expect(safeUrl("/blog/articulo")).toBe("/blog/articulo");
    expect(safeUrl("/")).toBe("/");
  });

  it("quita los espacios de los extremos", () => {
    expect(safeUrl("  https://ejemplo.com  ")).toBe("https://ejemplo.com");
  });

  it("bloquea javascript:", () => {
    expect(safeUrl("javascript:alert(1)")).toBe("");
    expect(safeUrl("JaVaScRiPt:alert(1)")).toBe("");
  });

  it("bloquea data: y otros protocolos", () => {
    expect(safeUrl("data:text/html,<b>x</b>")).toBe("");
    expect(safeUrl("ftp://ejemplo.com")).toBe("");
    expect(safeUrl("file:///etc/passwd")).toBe("");
  });

  it("bloquea direcciones que saltan a otro sitio sin protocolo", () => {
    expect(safeUrl("//otro-sitio.com")).toBe("");
    expect(safeUrl("/\\otro-sitio.com")).toBe("");
  });

  it("devuelve vacío con valores que no son texto o no son direcciones", () => {
    expect(safeUrl(undefined)).toBe("");
    expect(safeUrl(null)).toBe("");
    expect(safeUrl(42)).toBe("");
    expect(safeUrl("")).toBe("");
    expect(safeUrl("texto suelto")).toBe("");
  });
});
