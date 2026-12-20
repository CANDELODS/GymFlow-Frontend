import { test, expect } from "@playwright/test";

// ============================================================
// CONFIGURACIÓN DE AUTENTICACIÓN
// ============================================================

// Utilizamos la sesión autenticada que generó auth.setup.ts.
test.use({
  storageState: "playwright/.auth/owner.json",
});

// ============================================================
// DATOS DE PRUEBA
// ============================================================

const validPassword = "GymFlowE2E2026!";

// Genera un nombre de usuario único para evitar conflictos
// con registros realizados en ejecuciones anteriores.
function generarUsuarioUnico(): string {
  return `e2e_admin_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
}

// ============================================================
// FUNCIONES AUXILIARES
// ============================================================

// Accede a la vista de usuarios administrativos.
async function accederAUsuariosAdministrativos(
  page: import("@playwright/test").Page
): Promise<void> {
  await page.goto("/admin/usuarios");

  await expect(
    page.getByRole("heading", {
      name: "Usuarios administrativos",
      level: 2,
      exact: true,
    })
  ).toBeVisible();
}

// Abre el modal de registro de usuarios administrativos.
async function abrirFormularioRegistro(
  page: import("@playwright/test").Page
): Promise<void> {
  await page
    .getByRole("button", {
      name: "Registrar usuario",
      exact: true,
    })
    .click();

  await expect(
    page.getByRole("heading", {
      name: "Registrar usuario administrativo",
      exact: true,
    })
  ).toBeVisible();
}

// Completa los campos del formulario con datos válidos.
async function completarFormularioRegistro(
  page: import("@playwright/test").Page,
  usuario: string,
  password: string = validPassword,
  confirmation: string = password
): Promise<void> {
  await page.getByLabel("Usuario", { exact: true }).fill(usuario);

  await page.getByLabel("Contraseña", { exact: true }).fill(password);

  await page
    .getByLabel("Confirmar contraseña", { exact: true })
    .fill(confirmation);
}

// Envía el formulario de registro.
async function enviarFormularioRegistro(
  page: import("@playwright/test").Page
): Promise<void> {
  await page
    .getByRole("button", {
      name: /Registrar usuario/,
    })
    .last()
    .click();
}

// Comprueba que se muestre la notificación de registro exitoso.
async function comprobarRegistroExitoso(
  page: import("@playwright/test").Page
): Promise<void> {
  await expect(
    page.getByText("El usuario administrativo se registró correctamente.", {
      exact: true,
    })
  ).toBeVisible();
}

// ============================================================
// PRUEBAS DE REGISTRO DE USUARIOS ADMINISTRATIVOS
// ============================================================

test.describe("Registro de usuarios administrativos", () => {
  // ----------------------------------------------------------
  // AU-01: Acceso al módulo
  // ----------------------------------------------------------

  test("AU-01 - El dueño puede acceder al módulo de usuarios administrativos", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);

    await expect(
      page.getByText(
        "Gestiona los usuarios que tienen acceso administrativo a GymFlow.",
        { exact: true }
      )
    ).toBeVisible();

    await expect(
      page.getByRole("button", {
        name: "Registrar usuario",
        exact: true,
      })
    ).toBeEnabled();
  });

  // ----------------------------------------------------------
  // AU-02: Apertura del formulario de registro
  // ----------------------------------------------------------

  test("AU-02 - El dueño puede abrir el formulario de registro de usuarios administrativos", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);
    await abrirFormularioRegistro(page);

    await expect(page.getByLabel("Usuario", { exact: true })).toBeVisible();
    await expect(page.getByLabel("Rol", { exact: true })).toBeVisible();
    await expect(page.getByLabel("Estado", { exact: true })).toBeVisible();

    await expect(page.getByLabel("Contraseña", { exact: true })).toBeVisible();

    await expect(
      page.getByLabel("Confirmar contraseña", { exact: true })
    ).toBeVisible();

    await expect(
      page.getByRole("button", {
        name: "Cancelar",
        exact: true,
      })
    ).toBeEnabled();

    await expect(
      page
        .getByRole("button", {
          name: /Registrar usuario/,
        })
        .last()
    ).toBeEnabled();
  });

  // ----------------------------------------------------------
  // AU-03: Validación de campos obligatorios
  // ----------------------------------------------------------

  test("AU-03 - El formulario muestra errores cuando los campos obligatorios están vacíos", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);
    await abrirFormularioRegistro(page);

    await enviarFormularioRegistro(page);

    await expect(
      page.getByText("El usuario es obligatorio.", { exact: true })
    ).toBeVisible();

    await expect(
      page.getByText("La contraseña es obligatoria.", { exact: true })
    ).toBeVisible();

    await expect(
      page.getByText("La confirmación de contraseña es obligatoria.", {
        exact: true,
      })
    ).toBeVisible();
  });

  // ----------------------------------------------------------
  // AU-04: Longitud mínima del usuario
  // ----------------------------------------------------------

  test("AU-04 - El formulario rechaza un usuario con menos de 5 caracteres", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);
    await abrirFormularioRegistro(page);

    await completarFormularioRegistro(page, "abcd");

    await enviarFormularioRegistro(page);

    await expect(
      page.getByText("El usuario debe tener entre 5 y 100 caracteres.", {
        exact: true,
      })
    ).toBeVisible();
  });

  // ----------------------------------------------------------
  // AU-05: Longitud máxima del usuario
  // ----------------------------------------------------------

  test("AU-05 - El formulario rechaza un usuario con más de 100 caracteres", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);
    await abrirFormularioRegistro(page);

    const usuario = "a".repeat(101);

    // Evitamos la restricción HTML de maxlength para probar
    // directamente la validación del composable.
    await page
      .getByLabel("Usuario", { exact: true })
      .evaluate((element, value) => {
        const input = element as HTMLInputElement;

        input.value = value;
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }, usuario);

    await page.getByLabel("Contraseña", { exact: true }).fill(validPassword);

    await page
      .getByLabel("Confirmar contraseña", { exact: true })
      .fill(validPassword);

    await enviarFormularioRegistro(page);

    await expect(
      page.getByText("El usuario debe tener entre 5 y 100 caracteres.", {
        exact: true,
      })
    ).toBeVisible();
  });

  // ----------------------------------------------------------
  // AU-06: Longitud mínima de la contraseña
  // ----------------------------------------------------------

  test("AU-06 - El formulario rechaza una contraseña menor de 8 caracteres", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);
    await abrirFormularioRegistro(page);

    await completarFormularioRegistro(page, generarUsuarioUnico(), "Ab1!");

    await enviarFormularioRegistro(page);

    await expect(
      page.getByText("La contraseña debe tener entre 8 y 255 caracteres.", {
        exact: true,
      })
    ).toBeVisible();
  });

  // ----------------------------------------------------------
  // AU-07: La contraseña debe contener números
  // ----------------------------------------------------------

  test("AU-07 - El formulario rechaza una contraseña que no contiene números", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);
    await abrirFormularioRegistro(page);

    const password = "Abcdefgh!";

    await completarFormularioRegistro(page, generarUsuarioUnico(), password);

    await enviarFormularioRegistro(page);

    await expect(
      page.getByText(
        "La contraseña debe contener un número y un carácter especial.",
        { exact: true }
      )
    ).toBeVisible();
  });

  // ----------------------------------------------------------
  // AU-08: La contraseña debe contener caracteres especiales
  // ----------------------------------------------------------

  test("AU-08 - El formulario rechaza una contraseña que no contiene caracteres especiales", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);
    await abrirFormularioRegistro(page);

    const password = "Abcdefgh1";

    await completarFormularioRegistro(page, generarUsuarioUnico(), password);

    await enviarFormularioRegistro(page);

    await expect(
      page.getByText(
        "La contraseña debe contener un número y un carácter especial.",
        { exact: true }
      )
    ).toBeVisible();
  });

  // ----------------------------------------------------------
  // AU-09: La confirmación debe coincidir con la contraseña
  // ----------------------------------------------------------

  test("AU-09 - El formulario rechaza una confirmación diferente de la contraseña", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);
    await abrirFormularioRegistro(page);

    await completarFormularioRegistro(
      page,
      generarUsuarioUnico(),
      validPassword,
      "OtraClave123!"
    );

    await enviarFormularioRegistro(page);

    await expect(
      page.getByText("Las contraseñas no coinciden.", { exact: true })
    ).toBeVisible();
  });

  // ----------------------------------------------------------
  // AU-10: Registro exitoso
  // ----------------------------------------------------------

  test("AU-10 - El dueño puede registrar un usuario administrativo correctamente", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);
    await abrirFormularioRegistro(page);

    const usuario = generarUsuarioUnico();

    await completarFormularioRegistro(page, usuario);

    await enviarFormularioRegistro(page);

    await expect(
      page.getByRole("heading", {
        name: "Registrar usuario administrativo",
        exact: true,
      })
    ).not.toBeVisible();

    await comprobarRegistroExitoso(page);
  });

  // ----------------------------------------------------------
  // AU-11: Registro de un usuario duplicado
  // ----------------------------------------------------------

  test("AU-11 - El formulario rechaza el registro de un usuario ya existente", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);
    await abrirFormularioRegistro(page);

    const usuario = generarUsuarioUnico();

    await completarFormularioRegistro(page, usuario);

    await enviarFormularioRegistro(page);

    await comprobarRegistroExitoso(page);

    // Volvemos a intentar registrar el mismo usuario.
    await abrirFormularioRegistro(page);

    await completarFormularioRegistro(page, usuario);

    await enviarFormularioRegistro(page);

    await expect(
      page.getByText("El nombre de usuario ya se encuentra registrado.", {
        exact: true,
      })
    ).toBeVisible();

    // El modal debe permanecer abierto cuando ocurre el error.
    await expect(
      page.getByRole("heading", {
        name: "Registrar usuario administrativo",
        exact: true,
      })
    ).toBeVisible();
  });

  // ----------------------------------------------------------
  // AU-12: Cancelar registro
  // ----------------------------------------------------------

  test("AU-12 - El dueño puede cancelar el registro de un usuario administrativo", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);
    await abrirFormularioRegistro(page);

    await page
      .getByLabel("Usuario", { exact: true })
      .fill(generarUsuarioUnico());

    await page
      .getByRole("button", {
        name: "Cancelar",
        exact: true,
      })
      .click();

    // Comprobamos que el modal se haya cerrado.
    await expect(page.getByRole("dialog")).not.toBeVisible();

    // No debe mostrarse una notificación de registro exitoso.
    await expect(
      page.getByText("El usuario administrativo se registró correctamente.", {
        exact: true,
      })
    ).not.toBeVisible();
  });

  // ----------------------------------------------------------
  // AU-13: Cerrar modal
  // ----------------------------------------------------------

  test("AU-13 - El dueño puede cerrar el formulario mediante el botón de cierre", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);
    await abrirFormularioRegistro(page);

    await page
      .getByRole("button", {
        name: "Cerrar modal",
        exact: true,
      })
      .click();

    await expect(page.getByRole("dialog")).not.toBeVisible();
  });

  // ----------------------------------------------------------
  // AU-14: Mostrar y ocultar contraseñas
  // ----------------------------------------------------------

  test("AU-14 - El dueño puede mostrar y ocultar las contraseñas", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);
    await abrirFormularioRegistro(page);

    const passwordInput = page.getByLabel("Contraseña", {
      exact: true,
    });

    const confirmationInput = page.getByLabel("Confirmar contraseña", {
      exact: true,
    });

    // Inicialmente ambos campos deben ocultar su contenido.
    await expect(passwordInput).toHaveAttribute("type", "password");
    await expect(confirmationInput).toHaveAttribute("type", "password");

    // Mostramos la contraseña.
    await page
      .getByRole("button", {
        name: "Mostrar contraseña",
        exact: true,
      })
      .click();

    await expect(passwordInput).toHaveAttribute("type", "text");

    // Volvemos a ocultarla.
    await page
      .getByRole("button", {
        name: "Ocultar contraseña",
        exact: true,
      })
      .click();

    await expect(passwordInput).toHaveAttribute("type", "password");

    // Mostramos la confirmación.
    await page
      .getByRole("button", {
        name: "Mostrar confirmación",
        exact: true,
      })
      .click();

    await expect(confirmationInput).toHaveAttribute("type", "text");

    // Volvemos a ocultar la confirmación.
    await page
      .getByRole("button", {
        name: "Ocultar confirmación",
        exact: true,
      })
      .click();

    await expect(confirmationInput).toHaveAttribute("type", "password");
  });

  // ----------------------------------------------------------
  // AU-15: Selección del rol
  // ----------------------------------------------------------

  test("AU-15 - El dueño puede seleccionar el rol del usuario administrativo", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);
    await abrirFormularioRegistro(page);

    const roleSelect = page.getByLabel("Rol", { exact: true });

    // El rol inicial debe ser Empleado.
    await expect(roleSelect).toHaveValue("empleado");

    // Seleccionamos Dueño.
    await roleSelect.selectOption("dueno");

    await expect(roleSelect).toHaveValue("dueno");

    // Volvemos a seleccionar Empleado.
    await roleSelect.selectOption("empleado");

    await expect(roleSelect).toHaveValue("empleado");
  });

  // ----------------------------------------------------------
  // AU-16: Selección del estado
  // ----------------------------------------------------------

  test("AU-16 - El dueño puede seleccionar el estado del usuario administrativo", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);
    await abrirFormularioRegistro(page);

    const statusSelect = page.getByLabel("Estado", { exact: true });

    // El estado inicial debe ser Activo.
    await expect(statusSelect).toHaveValue("true");

    // Seleccionamos Inactivo.
    await statusSelect.selectOption({ label: "Inactivo" });

    await expect(statusSelect).toHaveValue("false");

    // Volvemos a seleccionar Activo.
    await statusSelect.selectOption({ label: "Activo" });

    await expect(statusSelect).toHaveValue("true");
  });

  // ----------------------------------------------------------
  // AU-17: Registro con rol y estado alternativos
  // ----------------------------------------------------------

  test("AU-17 - El dueño puede registrar un usuario con rol Dueño y estado Inactivo", async ({
    page,
    browser,
  }) => {
    await accederAUsuariosAdministrativos(page);
    await abrirFormularioRegistro(page);

    const usuario = generarUsuarioUnico();

    await completarFormularioRegistro(page, usuario);

    await page.getByLabel("Rol", { exact: true }).selectOption("dueno");

    await page
      .getByLabel("Estado", { exact: true })
      .selectOption({ label: "Inactivo" });

    await expect(page.getByLabel("Rol", { exact: true })).toHaveValue("dueno");

    await expect(page.getByLabel("Estado", { exact: true })).toHaveValue(
      "false"
    );

    await enviarFormularioRegistro(page);

    await comprobarRegistroExitoso(page);

    // Creamos un contexto independiente para probar el inicio de sesión.
    const context = await browser.newContext({
      baseURL: process.env.E2E_BASE_URL,
      storageState: {
        cookies: [],
        origins: [],
      },
    });

    const loginPage = await context.newPage();

    try {
      await loginPage.goto("/login");
      await expect(
        loginPage.getByLabel("Usuario", { exact: true })
      ).toBeVisible();

      await expect(
        loginPage.getByLabel("Contraseña", { exact: true })
      ).toBeVisible();

      await expect(
        loginPage.getByRole("button", {
          name: "Iniciar sesión",
          exact: true,
        })
      ).toBeVisible();

      await loginPage.getByLabel("Usuario", { exact: true }).fill(usuario);

      await loginPage
        .getByLabel("Contraseña", { exact: true })
        .fill(validPassword);

      await loginPage
        .getByRole("button", {
          name: "Iniciar sesión",
          exact: true,
        })
        .click();

      await expect(loginPage).toHaveURL(/\/login$/);

      await expect(loginPage.getByRole("alert")).toHaveText(
        "Las credenciales proporcionadas no son correctas."
      );
    } finally {
      await context.close();
    }
  });

  // ----------------------------------------------------------
  // AU-18: Longitud máxima de la contraseña
  // ----------------------------------------------------------

  test("AU-18 - El formulario rechaza una contraseña con más de 255 caracteres", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);
    await abrirFormularioRegistro(page);

    const password = `${"a".repeat(253)}1!`;

    // Superamos maxlength para comprobar la validación del composable.
    await page
      .getByLabel("Contraseña", { exact: true })
      .evaluate((element, value) => {
        const input = element as HTMLInputElement;

        input.value = value;
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }, `${password}a`);

    await page
      .getByLabel("Confirmar contraseña", { exact: true })
      .fill(`${password}a`);

    await page
      .getByLabel("Usuario", { exact: true })
      .fill(generarUsuarioUnico());

    await enviarFormularioRegistro(page);

    await expect(
      page.getByText("La contraseña debe tener entre 8 y 255 caracteres.", {
        exact: true,
      })
    ).toBeVisible();
  });

  // ----------------------------------------------------------
  // AU-19: Restricción de acceso para empleados
  // ----------------------------------------------------------

  test("AU-19 - El empleado no puede acceder al módulo de usuarios administrativos", async ({
    browser,
  }) => {
    // Obtenemos las credenciales del empleado desde las variables de entorno.
    const usuarioEmpleado = process.env.E2E_EMPLOYEE_USERNAME;
    const passwordEmpleado = process.env.E2E_EMPLOYEE_PASSWORD;

    if (!usuarioEmpleado || !passwordEmpleado) {
      throw new Error(
        "No se configuraron las credenciales del empleado en .env.test.local."
      );
    }

    // Creamos un contexto independiente, sin la sesión del dueño.
    const context = await browser.newContext({
      baseURL: process.env.E2E_BASE_URL,
      storageState: {
        cookies: [],
        origins: [],
      },
    });

    const loginPage = await context.newPage();

    try {
      // Accedemos al formulario de inicio de sesión.
      await loginPage.goto("/login");

      await expect(
        loginPage.getByLabel("Usuario", { exact: true })
      ).toBeVisible();

      await expect(
        loginPage.getByLabel("Contraseña", { exact: true })
      ).toBeVisible();

      // Iniciamos sesión con las credenciales del empleado.
      await loginPage
        .getByLabel("Usuario", { exact: true })
        .fill(usuarioEmpleado);

      await loginPage
        .getByLabel("Contraseña", { exact: true })
        .fill(passwordEmpleado);

      await loginPage
        .getByRole("button", {
          name: "Iniciar sesión",
          exact: true,
        })
        .click();

      // Comprobamos que el empleado haya iniciado sesión.
      await expect(loginPage).toHaveURL(/\/admin$/);

      // El enlace al módulo de usuarios administrativos no debe aparecer.
      await expect(
        loginPage.getByRole("link", {
          name: "Usuarios administrativos",
          exact: true,
        })
      ).not.toBeVisible();

      // Intentamos acceder directamente al módulo.
      await loginPage.goto("/admin/usuarios");

      // El middleware de autorización debe redirigir al empleado.
      await expect(loginPage).toHaveURL(/\/admin$/);

      // Confirmamos nuevamente que no tiene acceso al módulo.
      await expect(
        loginPage.getByRole("heading", {
          name: "Usuarios administrativos",
          level: 2,
          exact: true,
        })
      ).not.toBeVisible();
    } finally {
      await context.close();
    }
  });
});
