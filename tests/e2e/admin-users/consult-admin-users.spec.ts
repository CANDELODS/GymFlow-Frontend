import { test, expect } from "@playwright/test";

// ============================================================
// CONFIGURACIÓN DE AUTENTICACIÓN
// ============================================================

// Utilizamos la sesión autenticada que generó auth.setup.ts.
test.use({
  storageState: "playwright/.auth/owner.json",
});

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

// ============================================================
// PRUEBAS DE CONSULTA DE USUARIOS ADMINISTRATIVOS
// ============================================================

test.describe("Consulta de usuarios administrativos", () => {
  // ----------------------------------------------------------
  // AUC-01: Consulta inicial de usuarios administrativos
  // ----------------------------------------------------------

  test("AUC-01 - El dueño puede consultar los usuarios administrativos registrados", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);

    const table = page.getByRole("table");

    // Comprobamos que la tabla esté visible.
    await expect(table).toBeVisible();

    // Esperamos a que finalice la consulta inicial.
    await expect(
      table.getByText("Cargando usuarios administrativos...", {
        exact: true,
      })
    ).not.toBeVisible();

    // Comprobamos que existan registros en la primera página.
    const rows = table.getByRole("row");

    await expect(rows).toHaveCount(6);

    // Comprobamos la información de paginación.
    await expect(
      page.getByText(/Mostrando\s+1-5\s+de\s+\d+\s+usuarios/)
    ).toBeVisible();

    // La primera página no debe permitir regresar.
    await expect(
      page.getByRole("button", {
        name: "Página anterior",
        exact: true,
      })
    ).toBeDisabled();

    // Debe permitir avanzar a la siguiente página.
    await expect(
      page.getByRole("button", {
        name: "Página siguiente",
        exact: true,
      })
    ).toBeEnabled();
  });

  // ----------------------------------------------------------
  // AUC-02: Estructura de la tabla
  // ----------------------------------------------------------

  test("AUC-02 - La tabla muestra las columnas correspondientes a los usuarios administrativos", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);

    const table = page.getByRole("table");

    await expect(table).toBeVisible();

    // Comprobamos los encabezados de la tabla.
    await expect(
      table.getByRole("columnheader", {
        name: "Usuario",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      table.getByRole("columnheader", {
        name: "Rol",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      table.getByRole("columnheader", {
        name: "Estado",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      table.getByRole("columnheader", {
        name: "Acciones",
        exact: true,
      })
    ).toBeVisible();

    // Comprobamos que no existan las columnas eliminadas.
    await expect(
      table.getByRole("columnheader", {
        name: "Nombre",
        exact: true,
      })
    ).toHaveCount(0);

    await expect(
      table.getByRole("columnheader", {
        name: "Último acceso",
        exact: true,
      })
    ).toHaveCount(0);
  });

  // ----------------------------------------------------------
  // AUC-03: Visualización de los datos de los usuarios
  // ----------------------------------------------------------

  test("AUC-03 - La tabla muestra correctamente la información de los usuarios administrativos", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);

    const table = page.getByRole("table");

    // Esperamos a que finalice la consulta inicial.
    await expect(
      table.getByText("Cargando usuarios administrativos...", {
        exact: true,
      })
    ).not.toBeVisible();

    const rows = table.getByRole("row");

    // La primera fila corresponde a los encabezados.
    // Las siguientes cinco corresponden a los usuarios consultados.
    await expect(rows).toHaveCount(6);

    for (let index = 1; index <= 5; index++) {
      const row = rows.nth(index);
      const cells = row.getByRole("cell");

      // Cada usuario debe tener las cuatro columnas.
      await expect(cells).toHaveCount(4);

      // Comprobamos que se muestre el nombre de usuario.
      await expect(cells.nth(0)).toHaveText(/\S+/);

      // Comprobamos que se muestre un rol válido.
      await expect(cells.nth(1)).toContainText(/Dueño|Empleado/);

      // Comprobamos que se muestre un estado válido.
      await expect(cells.nth(2)).toContainText(/Activo|Inactivo/);
    }
  });

  // ----------------------------------------------------------
  // AUC-04: Búsqueda de usuarios existentes
  // ----------------------------------------------------------

  test("AUC-04 - El dueño puede buscar usuarios administrativos por su nombre de usuario", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);

    const searchInput = page.getByRole("searchbox", {
      name: "Buscar usuario",
      exact: true,
    });

    const table = page.getByRole("table");

    // Esperamos la respuesta del backend correspondiente a la búsqueda.
    const searchResponse = page.waitForResponse((response) => {
      const url = new URL(response.url());

      return (
        url.pathname.endsWith("/api/usuarios-administrativos") &&
        url.searchParams.get("usuario") === "admin" &&
        response.ok()
      );
    });

    // Buscamos un usuario existente.
    await searchInput.fill("admin");

    // Confirmamos que el backend haya respondido a la búsqueda.
    await searchResponse;

    // Comprobamos que el usuario admin aparezca entre los resultados.
    await expect(
      table.getByRole("cell", {
        name: "admin",
        exact: true,
      })
    ).toBeVisible();

    // Comprobamos que el término de búsqueda se conserve en el input.
    await expect(searchInput).toHaveValue("admin");
  });

  // ----------------------------------------------------------
  // AUC-05: Búsqueda sin resultados
  // ----------------------------------------------------------

  test("AUC-05 - El buscador muestra el estado vacío cuando no encuentra usuarios", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);

    const searchInput = page.getByRole("searchbox", {
      name: "Buscar usuario",
      exact: true,
    });

    const table = page.getByRole("table");

    // Esperamos la respuesta del backend para el término de búsqueda.
    const searchResponse = page.waitForResponse((response) => {
      const url = new URL(response.url());

      return (
        url.pathname.endsWith("/api/usuarios-administrativos") &&
        url.searchParams.get("usuario") === "usuario_inexistente_e2e" &&
        response.ok()
      );
    });

    await searchInput.fill("usuario_inexistente_e2e");

    await searchResponse;

    // La tabla conserva el encabezado y muestra una fila de estado vacío.
    await expect(table.getByRole("row")).toHaveCount(2);

    // No debe haber registros de usuarios.
    await expect(table.getByRole("cell")).toHaveCount(1);

    // La paginación no debe mostrarse cuando no hay resultados.
    await expect(
      page.getByRole("button", {
        name: "Página siguiente",
        exact: true,
      })
    ).toHaveCount(0);
  });

  // ----------------------------------------------------------
  // AUC-06: Navegación a la página siguiente
  // ----------------------------------------------------------

  test("AUC-06 - El dueño puede navegar a la página siguiente de usuarios administrativos", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);

    const table = page.getByRole("table");

    // Esperamos que la primera página esté cargada.
    await expect(table.getByRole("row")).toHaveCount(6);

    const nextButton = page.getByRole("button", {
      name: "Página siguiente",
      exact: true,
    });

    await expect(nextButton).toBeEnabled();

    // Esperamos la petición correspondiente a la segunda página.
    const nextPageResponse = page.waitForResponse((response) => {
      const url = new URL(response.url());

      return (
        url.pathname.endsWith("/api/usuarios-administrativos") &&
        url.searchParams.get("page") === "2" &&
        response.ok()
      );
    });

    await nextButton.click();

    await nextPageResponse;

    // La segunda página debe mostrar cinco registros.
    await expect(table.getByRole("row")).toHaveCount(6);

    // Comprobamos que el indicador de página se haya actualizado.
    await expect(page.getByText(/^\s*2\s*\/\s*\d+\s*$/)).toBeVisible();

    // Ahora debe estar habilitado el botón Anterior.
    await expect(
      page.getByRole("button", {
        name: "Página anterior",
        exact: true,
      })
    ).toBeEnabled();
  });

  // ----------------------------------------------------------
  // AUC-07: Navegación a la página anterior
  // ----------------------------------------------------------

  test("AUC-07 - El dueño puede regresar a la página anterior de usuarios administrativos", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);

    const table = page.getByRole("table");

    // Esperamos la carga inicial.
    await expect(table.getByRole("row")).toHaveCount(6);

    const nextButton = page.getByRole("button", {
      name: "Página siguiente",
      exact: true,
    });

    // Navegamos a la segunda página.
    const nextPageResponse = page.waitForResponse((response) => {
      const url = new URL(response.url());

      return (
        url.pathname.endsWith("/api/usuarios-administrativos") &&
        url.searchParams.get("page") === "2" &&
        response.ok()
      );
    });

    await nextButton.click();
    await nextPageResponse;

    await expect(page.getByText(/^\s*2\s*\/\s*\d+\s*$/)).toBeVisible();

    // Regresamos a la primera página.
    const previousButton = page.getByRole("button", {
      name: "Página anterior",
      exact: true,
    });

    const previousPageResponse = page.waitForResponse((response) => {
      const url = new URL(response.url());

      return (
        url.pathname.endsWith("/api/usuarios-administrativos") &&
        url.searchParams.get("page") === "1" &&
        response.ok()
      );
    });

    await previousButton.click();
    await previousPageResponse;

    // Comprobamos que volvimos a la primera página.
    await expect(page.getByText(/^\s*1\s*\/\s*\d+\s*$/)).toBeVisible();

    await expect(table.getByRole("row")).toHaveCount(6);

    // El botón Anterior debe volver a estar deshabilitado.
    await expect(previousButton).toBeDisabled();
  });

  // ----------------------------------------------------------
  // AUC-08: Reinicio de paginación al buscar
  // ----------------------------------------------------------

  test("AUC-08 - La búsqueda reinicia la paginación a la primera página", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);

    const table = page.getByRole("table");

    // Navegamos a la segunda página.
    const nextPageResponse = page.waitForResponse((response) => {
      const url = new URL(response.url());

      return (
        url.pathname.endsWith("/api/usuarios-administrativos") &&
        url.searchParams.get("page") === "2" &&
        response.ok()
      );
    });

    await page
      .getByRole("button", {
        name: "Página siguiente",
        exact: true,
      })
      .click();

    await nextPageResponse;

    // Comprobamos que estamos en la segunda página.
    await expect(page.getByText(/^\s*2\s*\/\s*\d+\s*$/)).toBeVisible();

    // Buscamos un usuario existente.
    const searchInput = page.getByRole("searchbox", {
      name: "Buscar usuario",
      exact: true,
    });

    const searchResponse = page.waitForResponse((response) => {
      const url = new URL(response.url());

      return (
        url.pathname.endsWith("/api/usuarios-administrativos") &&
        url.searchParams.get("usuario") === "admin" &&
        url.searchParams.get("page") === "1" &&
        response.ok()
      );
    });

    await searchInput.fill("admin");

    await searchResponse;

    // La búsqueda debe regresar a la primera página.
    await expect(page.getByText(/^\s*1\s*\/\s*\d+\s*$/)).toBeVisible();

    // Comprobamos que el usuario buscado aparece.
    await expect(
      table.getByRole("cell", {
        name: "admin",
        exact: true,
      })
    ).toBeVisible();
  });

  // ----------------------------------------------------------
  // AUC-09: Identificación de estados
  // ----------------------------------------------------------

  test("AUC-09 - La tabla diferencia visualmente usuarios activos e inactivos", async ({
    page,
  }) => {
    await accederAUsuariosAdministrativos(page);

    const table = page.getByRole("table");

    // Esperamos los registros iniciales.
    await expect(table.getByRole("row")).toHaveCount(6);

    const rows = table.getByRole("row");

    let activeUsers = 0;
    let inactiveUsers = 0;

    for (let index = 1; index <= 5; index++) {
      const row = rows.nth(index);

      const statusCell = row.getByRole("cell").nth(2);

      if (await statusCell.getByText("Activo", { exact: true }).count()) {
        activeUsers++;
      }

      if (await statusCell.getByText("Inactivo", { exact: true }).count()) {
        inactiveUsers++;
      }
    }

    // Los estados deben ser identificables.
    expect(activeUsers + inactiveUsers).toBe(5);

    // Comprobamos que la primera página contiene ambos estados.
    expect(activeUsers).toBeGreaterThan(0);
    expect(inactiveUsers).toBeGreaterThan(0);
  });
});
