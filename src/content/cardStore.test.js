import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("firebase/firestore/lite", () => ({
  doc: vi.fn(() => "ref"),
  getDoc: vi.fn(),
  setDoc: vi.fn(),
}));
vi.mock("../Components/Firebase/Firebase", () => ({ db: {} }));

const { getDoc, setDoc } = await import("firebase/firestore/lite");
const { loadCard, saveCard } = await import("./cardStore");

const snap = (data) => ({ data: () => data });

beforeEach(() => vi.mocked(setDoc).mockReset());

describe("loadCard", () => {
  it("sin nada guardado devuelve los textos originales en los dos idiomas", async () => {
    getDoc.mockResolvedValueOnce(snap(undefined));
    const card = await loadCard();
    expect(card.es.role).toBe("Desarrollador Full Stack");
    expect(card.en.role).toBe("Full Stack Developer");
  });

  it("usa lo guardado y completa lo que falta o no es texto", async () => {
    getDoc.mockResolvedValueOnce(snap({ es: { role: "Ingeniero", sub: 5 } }));
    const { es } = await loadCard();
    expect(es.role).toBe("Ingeniero");
    expect(es.sub).toContain("Ingeniero electrónico");
    expect(es.avail).toContain("Disponible");
  });
});

describe("saveCard", () => {
  it("quita espacios y un campo vacío vuelve al texto original", async () => {
    const clean = await saveCard({ es: { role: "  Líder  ", avail: "   " } });
    expect(clean.es.role).toBe("Líder");
    expect(clean.es.avail).toContain("Disponible");
    expect(setDoc).toHaveBeenCalledWith("ref", { ...clean, updatedAt: expect.any(String) });
  });
});
