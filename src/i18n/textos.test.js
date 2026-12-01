import { describe, expect, it } from "vitest";
import en from "./en.json";
import es from "./es.json";

// Rutas de todas las claves ("about.title"); las listas cuentan como un solo valor.
function keysOf(obj, prefix = "") {
  return Object.entries(obj).flatMap(([key, value]) =>
    value && typeof value === "object" && !Array.isArray(value)
      ? keysOf(value, `${prefix}${key}.`)
      : [`${prefix}${key}`]
  );
}

describe("textos en español e inglés", () => {
  it("el inglés tiene todas las claves del español", () => {
    const enKeys = new Set(keysOf(en));
    expect(keysOf(es).filter((key) => !enKeys.has(key))).toEqual([]);
  });

  it("ningún texto está vacío", () => {
    for (const [name, json] of [["es", es], ["en", en]]) {
      const empty = keysOf(json).filter((key) => {
        const value = key.split(".").reduce((o, k) => o[k], json);
        return value === "" || (Array.isArray(value) && value.length === 0);
      });
      expect(empty, `claves vacías en ${name}`).toEqual([]);
    }
  });

  it("la ficha de Sobre mí tiene una sola marca de idiomas y la del CV, en los dos idiomas", () => {
    for (const json of [es, en]) {
      const texts = json.about.profile.map((item) => item.text);
      expect(texts.filter((t) => t === "IDIOMAS")).toHaveLength(1);
      expect(texts.filter((t) => t === "CV")).toHaveLength(1);
    }
  });

  it("la ficha tiene los mismos renglones en los dos idiomas", () => {
    expect(en.about.profile).toHaveLength(es.about.profile.length);
  });

  it("los textos con {{variables}} usan las mismas en los dos idiomas", () => {
    const vars = (text) => (String(text).match(/{{\w+}}/g) ?? []).sort();
    for (const key of keysOf(es)) {
      const get = (json) => key.split(".").reduce((o, k) => o?.[k], json);
      if (typeof get(es) === "string") expect(vars(get(en)), key).toEqual(vars(get(es)));
    }
  });
});
