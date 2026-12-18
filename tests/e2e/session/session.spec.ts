import { test, expect } from "@playwright/test";

// ============================================================
// CREDENCIALES DE PRUEBA
// ============================================================

// Recuperamos el nombre de usuario del dueño desde las variables
// de entorno. Lo utilizamos para comprobar su identificación
// en los escenarios que requieren una sesión autenticada.

const ownerUsername = process.env.E2E_OWNER_USERNAME;

// Comprobamos que el nombre de usuario esté configurado.
if (!ownerUsername) {
  throw new Error("Falta la variable E2E_OWNER_USERNAME.");
}

// ============================================================
// PRUEBAS DE SESIÓN
// ============================================================

test.describe("Gestión de sesión", () => {
  // ==========================================================
  // ESCENARIOS CON SESIÓN AUTENTICADA
  // ==========================================================

  // ----------------------------------------------------------
  // SES-01 y SES-03: Sesión compartida sin invalidación
  // ----------------------------------------------------------

  test.describe("Escenarios con sesión autenticada", () => {
    // Reutilizamos una sesión que no será invalidada
    // por ninguno de estos dos escenarios.

    test.use({ storageState: "playwright/.auth/owner.json" });

    // ----------------------------------------------------------
    // SES-01: Recuperar sesión al recargar
    // ----------------------------------------------------------

    test("SES-01 - La aplicación recupera la sesión al recargar la página", async ({
      page,
    }) => {
      // Accedemos directamente al área administrativa.
      await page.goto("/admin");

      // Comprobamos que estamos en el área administrativa.
      await expect(page).toHaveURL(/\/admin$/);

      // Verificamos que se conserve la identificación del usuario.
      await expect(
        page.getByText(ownerUsername, { exact: true })
      ).toBeVisible();

      // Comprobamos que también se conserve su rol.
      await expect(page.getByText("Dueño", { exact: true })).toBeVisible();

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
      await expect(page.getByText("Dueño", { exact: true })).toBeVisible();
    });

    // ----------------------------------------------------------
    // SES-03: Acceder al login estando autenticado
    // ----------------------------------------------------------

    test("SES-03 - Un usuario autenticado no puede volver al login", async ({
      page,
    }) => {
      // Accedemos al área administrativa con la sesión autenticada.
      await page.goto("/admin");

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
  });

  // ----------------------------------------------------------
  // SES-02: Cerrar sesión
  // ----------------------------------------------------------

  test.describe("Cierre de sesión", () => {
    // Utilizamos una sesión independiente porque este escenario
    // invalida la sesión en el backend.

    test.use({
      storageState: "playwright/.auth/owner-logout-02.json",
    });

    test("SES-02 - El usuario puede cerrar su sesión", async ({ page }) => {
      // Accedemos al área administrativa con la sesión autenticada.
      await page.goto("/admin");

      // Localizamos el botón que contiene la información del usuario.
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
  });

  // ----------------------------------------------------------
  // SES-05: Intentar acceder después de cerrar sesión
  // ----------------------------------------------------------

  test.describe("Acceso después de cerrar sesión", () => {
    // SES-05 necesita su propia sesión porque también la invalida.
    test.use({
      storageState: "playwright/.auth/owner-logout-05.json",
    });

    test("SES-05 - El usuario no puede acceder al área administrativa después de cerrar sesión", async ({
      page,
    }) => {
      // Accedemos al área administrativa con una sesión válida.
      await page.goto("/admin");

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
  });

  // ==========================================================
  // ESCENARIOS SIN SESIÓN AUTENTICADA
  // ==========================================================

  test.describe("Escenarios sin sesión autenticada", () => {
    // Establecemos un estado de almacenamiento vacío.
    // Esto garantiza que estas pruebas no hereden cookies
    // de autenticación generadas por auth.setup.ts.

    test.use({
      storageState: {
        cookies: [],
        origins: [],
      },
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
    // SES-06: Recuperar la aplicación sin una sesión válida
    // ----------------------------------------------------------

    test("SES-06 - La aplicación inicia correctamente cuando no existe una sesión válida", async ({
      page,
    }) => {
      // Accedemos al formulario de inicio de sesión.
      await page.goto("/login");

      // La aplicación intenta recuperar la sesión mediante
      // GET /api/user. Laravel responderá 401 si no existe
      // una sesión autenticada, y el store debe manejarlo.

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
});
