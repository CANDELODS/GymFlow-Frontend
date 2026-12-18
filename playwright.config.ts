import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";

// Carga las variables de entorno desde el archivo .env.test.local
dotenv.config({ path: ".env.test.local" });

const baseURL = process.env.E2E_BASE_URL;

if (!baseURL) {
  throw new Error("La variable E2E_BASE_URL no está definida.");
}

export default defineConfig({
  // Directorio donde se encuentran las pruebas E2E.
  testDir: "./tests",

  // Permite ejecutar pruebas en paralelo.
  fullyParallel: true,

  // Evita ejecutar pruebas marcadas como exclusivas en CI.
  forbidOnly: !!process.env.CI,

  // Reintenta las pruebas fallidas en CI.
  retries: process.env.CI ? 2 : 0,

  // Utiliza un único worker para evitar solicitudes simultáneas.
  workers: 1,

  // Genera un informe HTML.
  reporter: "html",

  // Configuración general de las pruebas.
  use: {
    baseURL,

    // Guarda una traza cuando una prueba se reintenta.
    trace: "on-first-retry",
  },

  // Proyectos que utilizaremos para ejecutar las pruebas.
  projects: [
    {
      // Este proyecto prepara el estado autenticado.
      name: "setup",
      testMatch: /.*\.setup\.ts/,
    },
    {
      // Este proyecto ejecuta las pruebas en Chromium.
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      dependencies: ["setup"],
      testIgnore: /.*\.setup\.ts/,
    },
  ],

  // Servidor de desarrollo del frontend.
  webServer: {
    command: "npm run serve",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
