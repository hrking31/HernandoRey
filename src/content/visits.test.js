import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { memoryStorage } from "../test/memoryStorage";

vi.mock("firebase/firestore/lite", () => ({
  doc: vi.fn((_db, _collection, id) => id),
  getDoc: vi.fn(),
  increment: vi.fn((n) => ({ sumar: n })),
  setDoc: vi.fn(),
}));
vi.mock("../Components/Firebase/Firebase", () => ({ db: {} }));

const { getDoc, setDoc } = await import("firebase/firestore/lite");
const { COUNTERS, countSiteVisit, loadVisits, resetVisits } = await import("./visits");

const visit = (hostname, pathname = "/") =>
  vi.stubGlobal("window", { location: { hostname, pathname } });

beforeEach(() => {
  setDoc.mockReset();
  setDoc.mockResolvedValue();
  vi.stubGlobal("sessionStorage", memoryStorage());
});
afterEach(() => vi.unstubAllGlobals());

describe("countSiteVisit", () => {
  it("suma 1 una sola vez por pestaña", () => {
    visit("hernandorey-31.web.app");
    countSiteVisit();
    countSiteVisit();
    expect(setDoc).toHaveBeenCalledTimes(1);
    expect(setDoc).toHaveBeenCalledWith("sitio", { total: { sumar: 1 } }, { merge: true });
  });

  it.each([
    ["localhost", "/"],
    ["127.0.0.1", "/"],
    ["hernandorey-31.web.app", "/admin"],
    ["hernandorey-31.web.app", "/signin"],
  ])("no cuenta en %s%s", (hostname, pathname) => {
    visit(hostname, pathname);
    countSiteVisit();
    expect(setDoc).not.toHaveBeenCalled();
  });

  it("no cuenta ni falla si el navegador bloquea el almacenamiento", () => {
    visit("hernandorey-31.web.app");
    vi.stubGlobal("sessionStorage", memoryStorage({ broken: true }));
    expect(() => countSiteVisit()).not.toThrow();
    expect(setDoc).not.toHaveBeenCalled();
  });
});

describe("resetVisits", () => {
  it("deja en cero solo el contador pedido", async () => {
    await resetVisits("qr");
    expect(setDoc).toHaveBeenCalledTimes(1);
    expect(setDoc).toHaveBeenCalledWith("qr", { total: 0 });
  });
});

describe("loadVisits", () => {
  it("devuelve los cuatro contadores, con 0 en los que no existen", async () => {
    getDoc.mockImplementation(async (id) => ({
      data: () => (id === "nfc" ? { total: 7 } : undefined),
    }));
    const visits = await loadVisits();
    expect(visits.map((v) => v.id)).toEqual(COUNTERS.map((c) => c.id));
    expect(visits.map((v) => v.total)).toEqual([0, 7, 0, 0]);
  });
});
