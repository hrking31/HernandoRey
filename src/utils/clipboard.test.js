import { describe, expect, it, vi } from "vitest";
import { copyText } from "./clipboard";

describe("copyText", () => {
  it("copia el texto y avisa que funcionó", async () => {
    const clipboard = { writeText: vi.fn().mockResolvedValue() };
    await expect(copyText("hola@correo.com", clipboard)).resolves.toBe(true);
    expect(clipboard.writeText).toHaveBeenCalledWith("hola@correo.com");
  });

  it("devuelve false si el navegador rechaza copiar", async () => {
    const clipboard = { writeText: vi.fn().mockRejectedValue(new Error("sin permiso")) };
    await expect(copyText("hola@correo.com", clipboard)).resolves.toBe(false);
  });

  it("devuelve false si no hay portapapeles", async () => {
    await expect(copyText("hola@correo.com", undefined)).resolves.toBe(false);
    await expect(copyText("hola@correo.com", {})).resolves.toBe(false);
  });
});
