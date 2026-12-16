import { test, expect } from "@playwright/test";

// ============================================================
// CREDENCIALES DE PRUEBA
// ============================================================

// Obtenemos las credenciales desde las variables de entorno.

const ownerUsername = process.env.E2E_OWNER_USERNAME;
const ownerPassword = process.env.E2E_OWNER_PASSWORD;

const employeeUsername = process.env.E2E_EMPLOYEE_USERNAME;
const employeePassword = process.env.E2E_EMPLOYEE_PASSWORD;

// Antes de ejecutar las pruebas que necesitan autenticación,
// comprobamos que las credenciales estén configuradas.
test.beforeAll(() => {
  expect(ownerUsername, "Falta E2E_OWNER_USERNAME").toBeTruthy();
  expect(ownerPassword, "Falta E2E_OWNER_PASSWORD").toBeTruthy();

  expect(employeeUsername, "Falta E2E_EMPLOYEE_USERNAME").toBeTruthy();
  expect(employeePassword, "Falta E2E_EMPLOYEE_PASSWORD").toBeTruthy();
});

// ============================================================
// PRUEBAS DE INICIO DE SESIÓN
// ============================================================

test.describe("Inicio de sesión", () => {
  // ----------------------------------------------------------
  // AUTH-01: Acceso al login
  // ----------------------------------------------------------

  test("AUTH-01 - El usuario puede acceder al formulario de inicio de sesión", async ({
    page,
  }) => {
    // Navegamos a la ruta de inicio de sesión.
    await page.goto("/login");

    // Comprobamos que estamos en la ruta correcta.
    await expect(page).toHaveURL(/\/login$/);

    // Verificamos que el título del formulario sea visible.
    await expect(
      page.getByRole("heading", { name: "Iniciar sesión" })
    ).toBeVisible();

    // Comprobamos que los campos de usuario y contraseña estén visibles.
    await expect(page.getByLabel("Usuario")).toBeVisible();

    await expect(
      page.getByRole("textbox", { name: "Contraseña" })
    ).toBeVisible();

    // Verificamos que el botón para enviar el formulario esté disponible.
    await expect(
      page.getByRole("button", { name: "Iniciar sesión" })
    ).toBeEnabled();
  });

  // ----------------------------------------------------------
  // AUTH-02: Validación de campos vacíos
  // ----------------------------------------------------------

  test("AUTH-02 - El formulario muestra errores cuando ambos campos están vacíos", async ({
    page,
  }) => {
    await page.goto("/login");

    // Registramos las peticiones POST que se dirijan al endpoint /login.
    // Queremos comprobar que la validación del frontend impide enviarlas.
    let loginRequests = 0;
    // page.on nos permite escuchar las peticiones HTTP que realiza el navegador.
    page.on("request", (request) => {
      if (
        request.method() === "POST" &&
        new URL(request.url()).pathname === "/login"
      ) {
        loginRequests++;
      }
    });

    // Intentamos enviar el formulario sin introducir ningún dato.
    await page.getByRole("button", { name: "Iniciar sesión" }).click();

    // Comprobamos que aparecen los mensajes de validación.
    await expect(
      page.getByText("El nombre de usuario es obligatorio.")
    ).toBeVisible();

    await expect(
      page.getByText("La contraseña es obligatoria.")
    ).toBeVisible();

    // Verificamos que el backend no recibió ninguna petición de login.
    expect(loginRequests).toBe(0);

    // El usuario debe permanecer en la página de inicio de sesión.
    await expect(page).toHaveURL(/\/login$/);
  });

  // ----------------------------------------------------------
  // AUTH-03: Validación cuando solamente se introduce el usuario
  // ----------------------------------------------------------

  test("AUTH-03 - El formulario solicita la contraseña cuando solo se introduce el usuario", async ({
    page,
  }) => {
    await page.goto("/login");

    let loginRequests = 0;

    // Contabilizamos las peticiones de inicio de sesión.
    page.on("request", (request) => {
      if (
        request.method() === "POST" &&
        new URL(request.url()).pathname === "/login"
      ) {
        loginRequests++;
      }
    });

    // Introducimos un usuario válido, pero dejamos la contraseña vacía.
    await page.getByLabel("Usuario").fill("usuario_prueba");

    // Intentamos enviar el formulario.
    await page.getByRole("button", { name: "Iniciar sesión" }).click();

    // El formulario debe indicar que la contraseña es obligatoria.
    await expect(
      page.getByText("La contraseña es obligatoria.")
    ).toBeVisible();

    // El campo de usuario no debe mostrar errores.
    await expect(
      page.getByText("El nombre de usuario es obligatorio.")
    ).not.toBeVisible();

    // No debe enviarse ninguna petición al backend.
    expect(loginRequests).toBe(0);
  });

  // ----------------------------------------------------------
  // AUTH-04: Validación cuando solamente se introduce la contraseña
  // ----------------------------------------------------------

  test("AUTH-04 - El formulario solicita el usuario cuando solo se introduce la contraseña", async ({
    page,
  }) => {
    await page.goto("/login");

    let loginRequests = 0;

    // Contabilizamos las peticiones de inicio de sesión.
    page.on("request", (request) => {
      if (
        request.method() === "POST" &&
        new URL(request.url()).pathname === "/login"
      ) {
        loginRequests++;
      }
    });

    // Introducimos una contraseña, pero dejamos el usuario vacío.
    await page
      .getByRole("textbox", { name: "Contraseña" })
      .fill("ContraseñaPrueba2026!");

    // Intentamos enviar el formulario.
    await page.getByRole("button", { name: "Iniciar sesión" }).click();

    // El formulario debe indicar que el usuario es obligatorio.
    await expect(
      page.getByText("El nombre de usuario es obligatorio.")
    ).toBeVisible();

    // El campo de contraseña no debe mostrar errores.
    await expect(
      page.getByText("La contraseña es obligatoria.")
    ).not.toBeVisible();

    // No debe enviarse ninguna petición al backend.
    expect(loginRequests).toBe(0);
  });

  // ----------------------------------------------------------
  // AUTH-05: Inicio de sesión con credenciales incorrectas
  // ----------------------------------------------------------

  test("AUTH-05 - El sistema rechaza las credenciales incorrectas", async ({
    page,
  }) => {
    await page.goto("/login");

    // Introducimos credenciales que cumplen las validaciones
    // del frontend, pero que no corresponden a un usuario válido.
    await page.getByLabel("Usuario").fill("usuario_inexistente");

    await page
      .getByRole("textbox", { name: "Contraseña" })
      .fill("ContraseñaIncorrecta2026!");

    // Enviamos las credenciales al backend.
    await page.getByRole("button", { name: "Iniciar sesión" }).click();

    // Esperamos el mensaje de error que devuelve la aplicación.
    // No fijamos un texto concreto porque el mensaje procede de Laravel.
    const errorMessage = page.getByRole("alert");

    await expect(errorMessage).toBeVisible();

    // Comprobamos que el mensaje no esté vacío.
    await expect(errorMessage).not.toBeEmpty();

    // El usuario debe permanecer en el formulario de inicio de sesión.
    await expect(page).toHaveURL(/\/login$/);
  });

  // ----------------------------------------------------------
  // AUTH-06: Mostrar y ocultar contraseña
  // ----------------------------------------------------------

  test("AUTH-06 - El usuario puede mostrar y ocultar su contraseña", async ({
    page,
  }) => {
    await page.goto("/login");

    // Localizamos el campo de contraseña mediante su rol y nombre accesible.
    const passwordInput = page.getByRole("textbox", {
      name: "Contraseña",
    });

    // Introducimos una contraseña de prueba.
    const testPassword = "ContraseñaPrueba2026!";

    await passwordInput.fill(testPassword);

    // Inicialmente, el campo debe ser de tipo password.
    await expect(passwordInput).toHaveAttribute("type", "password");

    // Localizamos y pulsamos el botón para mostrar la contraseña.
    await page.getByRole("button", { name: "Mostrar contraseña" }).click();

    // Comprobamos que ahora el campo sea de tipo text.
    await expect(passwordInput).toHaveAttribute("type", "text");

    // Verificamos que el contenido no se haya perdido.
    await expect(passwordInput).toHaveValue(testPassword);

    // Pulsamos nuevamente para ocultar la contraseña.
    await page.getByRole("button", { name: "Ocultar contraseña" }).click();

    // Comprobamos que vuelva a ser de tipo password.
    await expect(passwordInput).toHaveAttribute("type", "password");

    // El contenido debe conservarse después de ocultarla.
    await expect(passwordInput).toHaveValue(testPassword);
  });

  // ----------------------------------------------------------
  // AUTH-07: Inicio de sesión como dueño
  // ----------------------------------------------------------

  test("AUTH-07 - El dueño puede iniciar sesión", async ({ page }) => {
    await page.goto("/login");

    // Introducimos las credenciales del dueño.
    await page.getByLabel("Usuario").fill(ownerUsername!);

    await page
      .getByRole("textbox", { name: "Contraseña" })
      .fill(ownerPassword!);

    // Enviamos el formulario.
    await page.getByRole("button", { name: "Iniciar sesión" }).click();

    // Comprobamos que la aplicación redirija al área administrativa.
    await expect(page).toHaveURL(/\/admin$/);

    // Verificamos que se muestre la vista Resumen.
    await expect(
      page.getByRole("heading", { name: "Resumen" })
    ).toBeVisible();

    // Comprobamos que se identifique correctamente al usuario.
    await expect(
      page.getByText(ownerUsername!, { exact: true })
    ).toBeVisible();

    // Verificamos que el rol mostrado corresponda al dueño.
    await expect(
      page.getByText("Dueño", { exact: true })
    ).toBeVisible();
  });

  // ----------------------------------------------------------
  // AUTH-08: Inicio de sesión como empleado
  // ----------------------------------------------------------

  test("AUTH-08 - El empleado puede iniciar sesión", async ({ page }) => {
    await page.goto("/login");

    // Introducimos las credenciales del empleado.
    await page.getByLabel("Usuario").fill(employeeUsername!);

    await page
      .getByRole("textbox", { name: "Contraseña" })
      .fill(employeePassword!);

    // Enviamos el formulario.
    await page.getByRole("button", { name: "Iniciar sesión" }).click();

    // Comprobamos que la aplicación redirija al área administrativa.
    await expect(page).toHaveURL(/\/admin$/);

    // Verificamos que se muestre la vista Resumen.
    await expect(
      page.getByRole("heading", { name: "Resumen" })
    ).toBeVisible();

    // Comprobamos que se identifique correctamente al usuario.
    await expect(
      page.getByText(employeeUsername!, { exact: true })
    ).toBeVisible();

    // Verificamos que el rol mostrado corresponda al empleado.
    await expect(
      page.getByText("Empleado", { exact: true })
    ).toBeVisible();
  });
});
