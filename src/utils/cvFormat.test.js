import { describe, expect, it } from "vitest";
import { capital, fullName, noProtocol, prettyPhone } from "./cvFormat";

describe("prettyPhone", () => {
  it("separa un celular colombiano en grupos", () => {
    expect(prettyPhone("+573028446805")).toBe("+57 302 844 6805");
  });

  it("deja igual lo que no tiene ese formato", () => {
    expect(prettyPhone("+1 555 0100")).toBe("+1 555 0100");
    expect(prettyPhone("")).toBe("");
  });
});

describe("noProtocol", () => {
  it("quita https://, www. y la barra final", () => {
    expect(noProtocol("https://www.linkedin.com/in/hernandorey/")).toBe("linkedin.com/in/hernandorey");
    expect(noProtocol("http://hernandorey-31.web.app/")).toBe("hernandorey-31.web.app");
  });

  it("no toca una dirección sin protocolo", () => {
    expect(noProtocol("github.com/hrking31")).toBe("github.com/hrking31");
  });
});

describe("capital y fullName", () => {
  it("pone la inicial en mayúscula y el resto en minúscula", () => {
    expect(capital("HERNANDO")).toBe("Hernando");
    expect(capital("rey")).toBe("Rey");
    expect(capital("")).toBe("");
  });

  it("une nombre y apellido sin dejar espacios de sobra", () => {
    expect(fullName("HERNANDO", "REY")).toBe("Hernando Rey");
    expect(fullName("HERNANDO", "")).toBe("Hernando");
    expect(fullName("", "")).toBe("");
  });
});
