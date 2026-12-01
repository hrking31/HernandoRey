import { defineConfig } from "vitest/config";

// Las pruebas cubren la lógica que no se ve en pantalla (datos, idiomas, enlaces).
// maxWorkers limita los procesos en paralelo: sin límite este PC se queda sin memoria.
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.js"],
    maxWorkers: 3,
    restoreMocks: true,
  },
});
