import { test, expect, Browser } from "@playwright/test";

// ============================================================
// CREDENCIALES DE PRUEBA
// ============================================================

// Obtenemos las credenciales desde las variables de entorno.
function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Falta configurar la variable de entorno ${name}`);
  }

  return value;
}

const ownerUsername = getRequiredEnv("E2E_OWNER_USERNAME");
const ownerPassword = getRequiredEnv("E2E_OWNER_PASSWORD");

// Definimos los archivos donde guardaremos cada sesión.
const authFiles = [
  "playwright/.auth/owner.json",
  "playwright/.auth/owner-logout-02.json",
  "playwright/.auth/owner-logout-05.json",
];

// ============================================================
// PREPARACIÓN DE LAS SESIONES
// ============================================================

// Esta función inicia sesión en un contexto independiente
// y guarda su estado de autenticación en el archivo indicado.
async function createAuthenticatedState(
  browser: Browser,
  authFile: string
): Promise<void> {
  // Creamos un contexto de navegador nuevo, sin cookies previas.
  const context = await browser.newContext({
    baseURL: process.env.E2E_BASE_URL,
  });

  try {
    // Abrimos una página dentro del contexto.
    const page = await context.newPage();

    // Accedemos al formulario de inicio de sesión.
    await page.goto("/login");

    // Completamos las credenciales del dueño.
    await page.getByLabel("Usuario").fill(ownerUsername);

    await page
      .getByRole("textbox", { name: "Contraseña", exact: true })
      .fill(ownerPassword);

    // Iniciamos sesión.
    await page.getByRole("button", { name: "Iniciar sesión" }).click();

    // Comprobamos que el usuario haya ingresado correctamente.
    await expect(page).toHaveURL(/\/admin$/);

    // Guardamos las cookies y el estado de autenticación.
    await context.storageState({ path: authFile });
  } finally {
    // Cerramos el contexto para liberar sus recursos.
    await context.close();
  }
}

// ============================================================
// PREPARACIÓN DE LAS SESIONES
// ============================================================

test("Preparación de las sesiones autenticadas del dueño", async ({
  browser,
}) => {
  // Generamos tres sesiones independientes.
  // Cada una tendrá su propio identificador de sesión en Laravel.
  for (const authFile of authFiles) {
    await createAuthenticatedState(browser, authFile);
  }
});
