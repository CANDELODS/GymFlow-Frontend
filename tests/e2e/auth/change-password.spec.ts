import { test, expect } from "@playwright/test";

// ============================================================
// CONFIGURACIÓN DE AUTENTICACIÓN
// ============================================================

// Utilizamos la sesión autenticada que generó auth.setup.ts.
test.use({
  storageState: "playwright/.auth/owner.json",
});

// ============================================================
// CREDENCIALES DE PRUEBA
// ============================================================

// Obtenemos las credenciales del dueño desde las variables de entorno.
// No escribimos credenciales directamente en este archivo.
const ownerUsername = process.env.E2E_OWNER_USERNAME;
const ownerPassword = process.env.E2E_OWNER_PASSWORD;

// Antes de ejecutar las pruebas, comprobamos que las credenciales
// necesarias estén configuradas en .env.test.local.
test.beforeAll(() => {
  expect(ownerUsername, "Falta E2E_OWNER_USERNAME").toBeTruthy();
  expect(ownerPassword, "Falta E2E_OWNER_PASSWORD").toBeTruthy();
});

// ============================================================
// FUNCIÓN AUXILIAR
// ============================================================

// Accede a la vista de cambio de contraseña.
// La sesión ya está autenticada gracias a storageState.
async function accederAlCambioDeContrasena(
  page: import("@playwright/test").Page
): Promise<void> {
  // Accedemos directamente a la vista protegida.
  await page.goto("/admin/cambiar-contrasena");

  // Verificamos que se haya cargado correctamente.
  await expect(
    page.getByRole("heading", {
      name: "Cambiar contraseña",
      level: 2,
    })
  ).toBeVisible();
}

// ============================================================
// PRUEBAS DE CAMBIO DE CONTRASEÑA
// ============================================================

test.describe("Cambio de contraseña", () => {
  // ----------------------------------------------------------
  // CP-01: Acceso al formulario
  // ----------------------------------------------------------

  test("CP-01 - El usuario autenticado puede acceder al formulario de cambio de contraseña", async ({
    page,
  }) => {
    await accederAlCambioDeContrasena(page);

    // Verificamos que los tres campos estén visibles.
    await expect(
      page.getByRole("textbox", {
        name: "Contraseña actual",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      page.getByRole("textbox", {
        name: "Nueva contraseña",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      page.getByRole("textbox", {
        name: "Confirmar nueva contraseña",
        exact: true,
      })
    ).toBeVisible();

    // Comprobamos que el botón para actualizar esté disponible.
    await expect(
      page.getByRole("button", { name: /Actualizar contraseña/i })
    ).toBeEnabled();
  });

  // ----------------------------------------------------------
  // CP-02: Validación de campos vacíos
  // ----------------------------------------------------------

  test("CP-02 - El formulario muestra errores cuando los tres campos están vacíos", async ({
    page,
  }) => {
    await accederAlCambioDeContrasena(page);

    // Intentamos enviar el formulario sin introducir datos.
    await page.getByRole("button", { name: /Actualizar contraseña/i }).click();

    // Comprobamos que se muestran las validaciones correspondientes.
    await expect(
      page.getByText("La contraseña actual es obligatoria.")
    ).toBeVisible();

    await expect(
      page.getByText("La nueva contraseña es obligatoria.")
    ).toBeVisible();

    await expect(
      page.getByText("Debes confirmar la nueva contraseña.")
    ).toBeVisible();

    // El usuario debe permanecer en la vista de cambio de contraseña.
    await expect(page).toHaveURL(/\/admin\/cambiar-contrasena$/);
  });

  // ----------------------------------------------------------
  // CP-03: Longitud mínima de la nueva contraseña
  // ----------------------------------------------------------

  test("CP-03 - El formulario rechaza una nueva contraseña menor de 8 caracteres", async ({
    page,
  }) => {
    await accederAlCambioDeContrasena(page);

    // Introducimos una contraseña actual válida para el formulario.
    await page
      .getByRole("textbox", {
        name: "Contraseña actual",
        exact: true,
      })
      .fill("ContrasenaActual123!");

    // Introducimos una nueva contraseña que no alcanza la longitud mínima.
    await page
      .getByRole("textbox", {
        name: "Nueva contraseña",
        exact: true,
      })
      .fill("Ab1!");

    // Confirmamos el mismo valor para aislar la validación de longitud.
    await page
      .getByRole("textbox", {
        name: "Confirmar nueva contraseña",
        exact: true,
      })
      .fill("Ab1!");

    await page.getByRole("button", { name: /Actualizar contraseña/i }).click();

    // Comprobamos el mensaje de longitud mínima.
    await expect(
      page.getByText("La nueva contraseña debe tener al menos 8 caracteres.")
    ).toBeVisible();
  });

  // ----------------------------------------------------------
  // CP-04: La nueva contraseña debe contener números
  // ----------------------------------------------------------

  test("CP-04 - El formulario rechaza una nueva contraseña que no contiene números", async ({
    page,
  }) => {
    await accederAlCambioDeContrasena(page);

    await page
      .getByRole("textbox", {
        name: "Contraseña actual",
        exact: true,
      })
      .fill("ContrasenaActual123!");

    // La contraseña cumple la longitud y contiene un carácter especial,
    // pero no contiene ningún número.
    await page
      .getByRole("textbox", {
        name: "Nueva contraseña",
        exact: true,
      })
      .fill("Abcdefgh!");

    await page
      .getByRole("textbox", {
        name: "Confirmar nueva contraseña",
        exact: true,
      })
      .fill("Abcdefgh!");

    await page.getByRole("button", { name: /Actualizar contraseña/i }).click();

    // Comprobamos el mensaje que informa la ausencia de números.
    await expect(
      page.getByText("La nueva contraseña debe contener al menos un número.")
    ).toBeVisible();
  });

  // ----------------------------------------------------------
  // CP-05: La nueva contraseña debe contener caracteres especiales
  // ----------------------------------------------------------

  test("CP-05 - El formulario rechaza una nueva contraseña que no contiene caracteres especiales", async ({
    page,
  }) => {
    await accederAlCambioDeContrasena(page);

    await page
      .getByRole("textbox", {
        name: "Contraseña actual",
        exact: true,
      })
      .fill("ContrasenaActual123!");

    // La contraseña cumple la longitud y contiene números,
    // pero no tiene caracteres especiales.
    await page
      .getByRole("textbox", {
        name: "Nueva contraseña",
        exact: true,
      })
      .fill("Abcdefgh1");

    await page
      .getByRole("textbox", {
        name: "Confirmar nueva contraseña",
        exact: true,
      })
      .fill("Abcdefgh1");

    await page.getByRole("button", { name: /Actualizar contraseña/i }).click();

    // Comprobamos el mensaje que informa la ausencia de caracteres especiales.
    await expect(
      page.getByText(
        "La nueva contraseña debe contener al menos un carácter especial."
      )
    ).toBeVisible();
  });

  // ----------------------------------------------------------
  // CP-06: La confirmación debe coincidir con la nueva contraseña
  // ----------------------------------------------------------

  test("CP-06 - El formulario rechaza una confirmación diferente de la nueva contraseña", async ({
    page,
  }) => {
    await accederAlCambioDeContrasena(page);

    await page
      .getByRole("textbox", {
        name: "Contraseña actual",
        exact: true,
      })
      .fill("ContrasenaActual123!");

    // Introducimos una nueva contraseña válida, pero confirmamos
    // con un valor diferente.
    await page
      .getByRole("textbox", {
        name: "Nueva contraseña",
        exact: true,
      })
      .fill("NuevaClave123!");

    await page
      .getByRole("textbox", {
        name: "Confirmar nueva contraseña",
        exact: true,
      })
      .fill("OtraClave123!");

    await page.getByRole("button", { name: /Actualizar contraseña/i }).click();

    // Comprobamos el mensaje de confirmación.
    await expect(page.getByText("Las contraseñas no coinciden.")).toBeVisible();
  });

  // ----------------------------------------------------------
  // CP-07: La nueva contraseña debe ser diferente de la actual
  // ----------------------------------------------------------

  test("CP-07 - El formulario rechaza una nueva contraseña igual a la actual", async ({
    page,
  }) => {
    await accederAlCambioDeContrasena(page);

    const currentPassword = "ContrasenaActual123!";

    await page
      .getByRole("textbox", {
        name: "Contraseña actual",
        exact: true,
      })
      .fill(currentPassword);

    // Reutilizamos la contraseña actual como nueva contraseña.
    await page
      .getByRole("textbox", {
        name: "Nueva contraseña",
        exact: true,
      })
      .fill(currentPassword);

    await page
      .getByRole("textbox", {
        name: "Confirmar nueva contraseña",
        exact: true,
      })
      .fill(currentPassword);

    await page.getByRole("button", { name: /Actualizar contraseña/i }).click();

    // Comprobamos que el formulario rechace la reutilización.
    await expect(
      page.getByText("La nueva contraseña debe ser diferente de la actual.")
    ).toBeVisible();
  });
});
