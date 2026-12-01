import { describe, expect, it } from "vitest";
import { duplicatesOf, toList } from "./lists";

describe("toList", () => {
  it("separa un texto por comas y quita espacios", () => {
    expect(toList("React, Firebase ,  Vite")).toEqual(["React", "Firebase", "Vite"]);
  });

  it("descarta elementos vacíos", () => {
    expect(toList("a,, ,b,")).toEqual(["a", "b"]);
  });

  it("acepta un arreglo y lo limpia", () => {
    expect(toList([" a ", "", "  ", 3])).toEqual(["a", "3"]);
  });

  it("devuelve lista vacía con null o undefined", () => {
    expect(toList(null)).toEqual([]);
    expect(toList(undefined)).toEqual([]);
  });

  it("usa otro separador, como el salto de línea", () => {
    expect(toList("uno\ndos\n\ntres", "\n")).toEqual(["uno", "dos", "tres"]);
  });
});

describe("duplicatesOf", () => {
  it("encuentra repetidos sin distinguir mayúsculas", () => {
    expect(duplicatesOf("React, react, Vue")).toEqual(["react"]);
  });

  it("devuelve vacío si no hay repetidos", () => {
    expect(duplicatesOf("a, b, c")).toEqual([]);
  });

  it("no repite el aviso si un elemento sale tres veces", () => {
    expect(duplicatesOf("x, X, x")).toHaveLength(1);
  });

  it("funciona con arreglos y separador propio", () => {
    expect(duplicatesOf(["a", "A"])).toEqual(["A"]);
    expect(duplicatesOf("a\nb\na", "\n")).toEqual(["a"]);
  });
});
