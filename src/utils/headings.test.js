import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { headingsOf, slugify, textOf } from "./headings";

describe("slugify", () => {
  it("quita emoji y tildes y une con guiones", () => {
    expect(slugify("🤔 Por qué una pantalla")).toBe("por-que-una-pantalla");
  });

  it("convierte la ñ y los símbolos", () => {
    expect(slugify("Ñandú & Co.!")).toBe("nandu-co");
  });

  it("no deja guiones en los extremos", () => {
    expect(slugify("  --Hola--  ")).toBe("hola");
  });

  it("conserva los números", () => {
    expect(slugify("Paso 2: ESP32")).toBe("paso-2-esp32");
  });
});

describe("textOf", () => {
  it("une el texto de textos, números y elementos anidados", () => {
    const children = ["Hola ", createElement("b", null, "mundo"), 3];
    expect(textOf(children)).toBe("Hola mundo3");
  });

  it("funciona con un solo texto", () => {
    expect(textOf("solo")).toBe("solo");
  });

  it("entra en elementos dentro de elementos", () => {
    const children = createElement("em", null, ["a", createElement("b", null, "b")]);
    expect(textOf(children)).toBe("ab");
  });
});

describe("headingsOf", () => {
  const markdown = [
    "# Título del artículo",
    "## Uno",
    "texto",
    "```",
    "## No cuenta, está en código",
    "```",
    "## 🤔 **Dos** con [enlace](http://x.com)",
    "### Subtítulo que no entra",
    "## Tres ##",
  ].join("\n");

  it("lista solo los títulos de nivel 2", () => {
    expect(headingsOf(markdown).map((h) => h.text)).toEqual(["Uno", "Dos con enlace", "Tres"]);
  });

  it("ignora los títulos dentro de bloques de código", () => {
    expect(headingsOf(markdown).some((h) => h.text.includes("No cuenta"))).toBe(false);
  });

  it("genera el id igual que slugify y muestra el texto sin emoji", () => {
    expect(headingsOf(markdown)[1]).toEqual({ id: "dos-con-enlace", text: "Dos con enlace" });
  });

  it("también ignora bloques con ~~~", () => {
    expect(headingsOf("~~~\n## Oculto\n~~~\n## Visible")).toEqual([
      { id: "visible", text: "Visible" },
    ]);
  });

  it("devuelve vacío si no hay títulos", () => {
    expect(headingsOf("solo texto")).toEqual([]);
  });
});
