import { test, expect } from "@playwright/test";

// ============================================================
// CREDENCIALES DE PRUEBA
// ============================================================

// Recuperamos las credenciales del dueño desde las variables

const ownerUsername = process.env.E2E_OWNER_USERNAME;
const ownerPassword = process.env.E2E_OWNER_PASSWORD;

// Comprobamos que las credenciales estén configuradas.
// Si falta alguna, detenemos las pruebas con un mensaje claro.
if (!ownerUsername || !ownerPassword) {
  throw new Error("Faltan las credenciales E2E del dueño.");
}

// ============================================================
// FUNCIÓN AUXILIAR
// ============================================================

// Esta función permite iniciar sesión antes de ejecutar
// los escenarios que necesitan un usuario autenticado.
//
// Recibe el objeto page de Playwright, que representa
// la pestaña del navegador que estamos controlando.
//
// De esta manera evitamos repetir el mismo procedimiento
// de inicio de sesión en varias pruebas.

async function loginAsOwner(
  page: import("@playwright/test").Page
): Promise<void> {
  // Accedemos al formulario de inicio de sesión.
  await page.goto("/login");

  // Introducimos las credenciales del dueño.
  await page.getByLabel("Usuario").fill(ownerUsername);

  await page
    .getByRole("textbox", { name: "Contraseña" })
    .fill(ownerPassword);

  // Enviamos el formulario.
  await page.getByRole("button", { name: "Iniciar sesión" }).click();

  // Esperamos a que la aplicación nos lleve al área administrativa.
  await expect(page).toHaveURL(/\/admin$/);

  // Comprobamos que el usuario haya quedado autenticado.
  await expect(
    page.getByText(ownerUsername, { exact: true })
  ).toBeVisible();
}

// ============================================================
// PRUEBAS DE SESIÓN
// ============================================================

test.describe("Gestión de sesión", () => {
  // ----------------------------------------------------------
  // SES-01: Recuperar sesión al recargar
  // ----------------------------------------------------------

  test("SES-01 - La aplicación recupera la sesión al recargar la página", async ({
    page,
  }) => {
    // Iniciamos sesión como dueño.
    await loginAsOwner(page);

    // Recargamos la página para simular que el usuario
    // actualiza el navegador o vuelve a cargar la aplicación.
    await page.reload();

    // Comprobamos que seguimos en el área administrativa.
    await expect(page).toHaveURL(/\/admin$/);

    // Verificamos que se conserve la identificación del usuario.
    await expect(
      page.getByText(ownerUsername, { exact: true })
    ).toBeVisible();

    // Comprobamos que también se conserve su rol.
    await expect(
      page.getByText("Dueño", { exact: true })
    ).toBeVisible();
  });

  // ----------------------------------------------------------
  // SES-02: Cerrar sesión
  // ----------------------------------------------------------

  test("SES-02 - El usuario puede cerrar su sesión", async ({ page }) => {
    // Primero necesitamos una sesión autenticada.
    await loginAsOwner(page);

    // Localizamos el botón que contiene la información del usuario.
    // Utilizamos filter para identificarlo por el nombre del dueño.
    const userButton = page
      .getByRole("button")
      .filter({ hasText: ownerUsername });

    // Abrimos el menú desplegable del usuario.
    await userButton.click();

    // Comprobamos que aparezca la opción para cerrar sesión.
    const logoutButton = page.getByRole("button", {
      name: "Cerrar sesión",
    });

    await expect(logoutButton).toBeVisible();

    // Seleccionamos la opción para cerrar sesión.
    await logoutButton.click();

    // La aplicación debe redirigirnos al formulario de login.
    await expect(page).toHaveURL(/\/login$/);

    // Verificamos que el formulario vuelva a estar disponible.
    await expect(
      page.getByRole("heading", { name: "Iniciar sesión" })
    ).toBeVisible();

    // Comprobamos que ya no aparezca la información del usuario
    // autenticado en el encabezado administrativo.
    await expect(
      page.getByText(ownerUsername, { exact: true })
    ).not.toBeVisible();
  });

  // ----------------------------------------------------------
  // SES-03: Acceder al login estando autenticado
  // ----------------------------------------------------------

  test("SES-03 - Un usuario autenticado no puede volver al login", async ({
    page,
  }) => {
    // Iniciamos sesión como dueño.
    await loginAsOwner(page);

    // Intentamos acceder directamente al formulario de login.
    await page.goto("/login");

    // Vue Router debe detectar que el usuario ya está autenticado
    // y redirigirlo al área administrativa.
    await expect(page).toHaveURL(/\/admin$/);

    // Verificamos que el usuario siga identificado.
    await expect(
      page.getByText(ownerUsername, { exact: true })
    ).toBeVisible();

    // Comprobamos que se muestre nuevamente la vista Resumen.
    await expect(
      page.getByRole("heading", { name: "Resumen" })
    ).toBeVisible();
  });

  // ----------------------------------------------------------
  // SES-04: Acceder al área administrativa sin autenticación
  // ----------------------------------------------------------

  test("SES-04 - Un usuario no autenticado es redirigido al login al acceder al área administrativa", async ({
    page,
  }) => {
    // Intentamos acceder directamente a una ruta protegida
    // sin haber iniciado sesión previamente.
    await page.goto("/admin");

    // Vue Router debe impedir el acceso y redirigir al login.
    await expect(page).toHaveURL(/\/login\?redirect=\/admin$/);

    // Comprobamos que se muestre el formulario de inicio de sesión.
    await expect(
      page.getByRole("heading", { name: "Iniciar sesión" })
    ).toBeVisible();

    // Verificamos que no se muestre el encabezado administrativo.
    await expect(
      page.getByRole("heading", { name: "Resumen" })
    ).not.toBeVisible();
  });

  // ----------------------------------------------------------
  // SES-05: Intentar acceder después de cerrar sesión
  // ----------------------------------------------------------

  test("SES-05 - El usuario no puede acceder al área administrativa después de cerrar sesión", async ({
    page,
  }) => {
    // Iniciamos sesión para obtener una sesión válida.
    await loginAsOwner(page);

    // Abrimos el menú desplegable del usuario.
    const userButton = page
      .getByRole("button")
      .filter({ hasText: ownerUsername });

    await userButton.click();

    // Cerramos la sesión desde el menú.
    await page.getByRole("button", { name: "Cerrar sesión" }).click();

    // Esperamos a que la aplicación termine de redirigir al login.
    await expect(page).toHaveURL(/\/login$/);

    // Intentamos acceder nuevamente a la ruta protegida.
    await page.goto("/admin");

    // El sistema debe rechazar el acceso y redirigir al login.
    await expect(page).toHaveURL(/\/login\?redirect=\/admin$/);

    // Verificamos que el formulario de login esté disponible.
    await expect(
      page.getByRole("heading", { name: "Iniciar sesión" })
    ).toBeVisible();
  });

  // ----------------------------------------------------------
  // SES-06: Recuperar la aplicación sin una sesión válida
  // ----------------------------------------------------------

  test("SES-06 - La aplicación inicia correctamente cuando no existe una sesión válida", async ({
    page,
  }) => {
    // Cada prueba de Playwright utiliza un contexto de navegador
    // independiente. Por tanto, comenzamos sin las cookies de
    // autenticación utilizadas en otros escenarios.

    // Accedemos al formulario de inicio de sesión.
    await page.goto("/login");

    // La aplicación intenta recuperar la sesión mediante
    // GET /api/user. Laravel responderá 401 si no existe
    // una sesión autenticada, y el store debe manejarlo.
    //
    // Comprobamos que la aplicación siga funcionando y
    // permita al usuario acceder al formulario de login.
    await expect(page).toHaveURL(/\/login$/);

    await expect(
      page.getByRole("heading", { name: "Iniciar sesión" })
    ).toBeVisible();

    // No debe aparecer información de un usuario autenticado.
    await expect(
      page.getByRole("heading", { name: "Resumen" })
    ).not.toBeVisible();

    // El botón de inicio de sesión debe estar disponible.
    await expect(
      page.getByRole("button", { name: "Iniciar sesión" })
    ).toBeEnabled();
  });
});
