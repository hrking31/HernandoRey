import { Buffer } from "node:buffer";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// La tarjeta (/tarjeta) es una página aparte, sin React: aquí se comprueban sus
// archivos para que no se rompa sin que nadie lo note.
const read = (path) => readFileSync(new URL(`../../public/${path}`, import.meta.url), "utf8");

const html = read("tarjeta/index.html");
const script = read("tarjeta/tarjeta.js");

describe("textos de la tarjeta", () => {
  it("cada texto de la página existe en español y en inglés", () => {
    const keys = [...html.matchAll(/data-t="(\w+)"/g)].map((m) => m[1]);
    expect(keys.length).toBeGreaterThan(0);
    for (const key of keys) {
      expect(script.match(new RegExp(`\\b${key}: "`, "g")), key).toHaveLength(2);
    }
  });
});

describe.each(["hernando-rey.vcf", "hernando-rey-en.vcf"])("contacto %s", (name) => {
  const vcf = read(`tarjeta/${name}`);
  // Las líneas largas se parten y siguen con un espacio al comienzo.
  const lines = vcf.replace(/\r?\n /g, "").split(/\r?\n/).filter(Boolean);

  it("tiene nombre, celular y correo", () => {
    expect(lines[0]).toBe("BEGIN:VCARD");
    expect(lines.at(-1)).toBe("END:VCARD");
    expect(lines).toContain("FN:Hernando Rey");
    expect(lines).toContain("TEL;TYPE=CELL:+573028446805");
    expect(lines).toContain("EMAIL;TYPE=INTERNET:hrking31@gmail.com");
  });

  it("lleva la foto en JPEG", () => {
    const photo = lines.find((l) => l.startsWith("PHOTO;")).split(":")[1];
    expect(Buffer.from(photo, "base64").subarray(0, 2)).toEqual(Buffer.from([0xff, 0xd8]));
  });
});

describe("copia sin internet", () => {
  it("todos los archivos que guarda existen", () => {
    const files = [...read("tarjeta-sw.js").matchAll(/"\/(tarjeta\/[^"]+)"/g)].map((m) => m[1]);
    expect(files.length).toBeGreaterThan(5);
    for (const file of files) {
      expect(existsSync(new URL(`../../public/${file}`, import.meta.url)), file).toBe(true);
    }
  });
});
