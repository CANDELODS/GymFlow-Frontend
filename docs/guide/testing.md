# Pruebas automatizadas E2E

## 1. Introducción

GymFlow Frontend utiliza **Playwright Test** para implementar pruebas automatizadas de extremo a extremo (*End-to-End Testing* o E2E).

Estas pruebas permiten verificar el comportamiento de la aplicación desde la perspectiva del usuario, interactuando con la interfaz mediante un navegador y comprobando la comunicación con el backend.

La estrategia actual se centra en verificar los flujos de autenticación, la gestión de sesiones, el cambio de contraseña y la gestión de usuarios administrativos, incluyendo el registro, la consulta, las validaciones de sus formularios y las restricciones de acceso según el rol del usuario.

## 2. Objetivos

La implementación de pruebas E2E tiene los siguientes objetivos:

- Verificar que las funcionalidades implementadas se comporten de acuerdo con los resultados esperados.
- Comprobar la interacción entre la interfaz, la navegación y el backend.
- Detectar errores en los flujos de autenticación y gestión de sesiones.
- Validar las restricciones de acceso a las rutas protegidas.
- Comprobar las validaciones de los formularios desde la perspectiva del usuario.
- Verificar la presentación, búsqueda y paginación de los usuarios administrativos.
- Facilitar la detección de regresiones cuando se incorporen nuevos cambios.

## 3. Herramientas utilizadas

La estrategia de pruebas utiliza las siguientes herramientas:

| Herramienta | Responsabilidad |
|---|---|
| Playwright Test | Ejecución y organización de las pruebas automatizadas. |
| Chromium | Navegador utilizado para ejecutar los escenarios. |
| TypeScript | Implementación de los archivos de prueba. |
| dotenv | Carga de las variables de entorno utilizadas durante las pruebas. |
| Laravel | Backend con el que interactúa la aplicación durante la ejecución. |

Playwright permite controlar el navegador, interactuar con los elementos de la interfaz, realizar solicitudes y verificar los resultados mediante aserciones.

## 4. Organización de las pruebas

Los archivos de prueba se encuentran dentro de `tests/e2e/`, organizados según la funcionalidad que verifican.

La estructura actual es la siguiente:

```text
tests/
└── e2e/
    ├── admin-users/
    │   ├── consult-admin-users.spec.ts
    │   └── register-admin-user.spec.ts
    ├── auth/
    │   ├── auth.setup.ts
    │   ├── change-password.spec.ts
    │   └── login.spec.ts
    └── session/
        └── session.spec.ts
```

Cada archivo `.spec.ts` agrupa los escenarios relacionados con una funcionalidad específica.

El archivo `auth.setup.ts` se encarga de preparar los estados de autenticación que necesitan algunas pruebas para ejecutarse.

## 5. Configuración de Playwright

La configuración general de Playwright se encuentra en `playwright.config.ts`, ubicado en la raíz del proyecto.

Este archivo centraliza los parámetros necesarios para ejecutar las pruebas.

### 5.1. Variables de entorno

Antes de definir la configuración, se utiliza `dotenv` para cargar las variables del archivo `.env.test.local`.

La URL base de la aplicación se obtiene mediante `E2E_BASE_URL`. Si esta variable no está definida, la configuración detiene la ejecución mostrando un error.

Esto permite mantener separadas las direcciones y credenciales utilizadas durante el desarrollo y las pruebas automatizadas.

### 5.2. Proyectos de ejecución

Playwright utiliza proyectos para organizar las diferentes etapas de ejecución.

Actualmente se definen dos proyectos:

| Proyecto | Responsabilidad |
|---|---|
| `setup` | Ejecuta la preparación de los estados de autenticación mediante `auth.setup.ts`. |
| `chromium` | Ejecuta los escenarios E2E utilizando el navegador Chromium y los estados preparados. |

El proyecto `chromium` depende de la finalización del proyecto `setup`, garantizando que los estados de autenticación estén disponibles antes de ejecutar las pruebas que los necesitan.

### 5.3. Servidor de desarrollo

Playwright utiliza la opción `webServer` para iniciar el servidor de desarrollo del frontend mediante:

```bash
npm run serve
```

La configuración comprueba la disponibilidad del servidor utilizando la URL base definida en las variables de entorno.

Cuando se ejecuta localmente, puede reutilizar un servidor que ya esté iniciado. En entornos de integración continua, se configura para iniciar uno nuevo.

El backend de Laravel debe permanecer disponible durante la ejecución de las pruebas, ya que los escenarios interactúan con sus endpoints.

### 5.4. Ejecución secuencial

La configuración utiliza un único *worker* para ejecutar las pruebas de manera secuencial.

Esta decisión permite reducir los conflictos entre escenarios que interactúan con sesiones administradas por Laravel.

Aunque cada prueba utiliza su propio contexto de navegador, algunas pueden partir de un mismo estado de autenticación. Cuando un escenario cierra sesión, Laravel invalida la sesión correspondiente en el servidor.

Por este motivo, la ejecución secuencial y la separación de estados de autenticación permiten mantener un comportamiento predecible durante las pruebas.

### 5.5. Informes y trazas

Playwright utiliza el reporte HTML para presentar los resultados de la ejecución.

También se encuentra configurada la captura de trazas mediante `trace: "on-first-retry"`, que permite obtener información adicional cuando una prueba necesita reintentarse.

Los reintentos se habilitan en entornos de integración continua, mientras que en la ejecución local se mantienen desactivados para facilitar la identificación de errores.

## 6. Preparación de sesiones de autenticación

El archivo `tests/e2e/auth/auth.setup.ts` prepara las sesiones autenticadas que utilizan los escenarios correspondientes.

Para ello, realiza el siguiente procedimiento:

1. Recupera las credenciales del dueño desde las variables de entorno.
2. Crea un contexto de navegador independiente.
3. Accede al formulario de inicio de sesión.
4. Introduce las credenciales y envía el formulario.
5. Comprueba que el inicio de sesión haya sido exitoso.
6. Guarda el estado de autenticación mediante `storageState`.
7. Cierra el contexto utilizado para la preparación.

Este procedimiento se realiza para generar tres estados independientes:

| Archivo | Propósito |
|---|---|
| `owner.json` | Estado de autenticación utilizado en escenarios que necesitan una sesión del dueño y no invalidan esa sesión. |
| `owner-logout-02.json` | Estado independiente para el escenario SES-02, que realiza el cierre de sesión. |
| `owner-logout-05.json` | Estado independiente para el escenario SES-05, que también realiza el cierre de sesión. |

### 6.1. Almacenamiento de estados

Los archivos generados se almacenan dentro de:

```text
playwright/
└── .auth/
    ├── owner.json
    ├── owner-logout-02.json
    └── owner-logout-05.json
```

Playwright utiliza estos archivos mediante la opción `storageState`, que permite inicializar un contexto de navegador con las cookies y demás información de almacenamiento correspondiente.

En el entorno actual, estos estados contienen principalmente las cookies necesarias para mantener la autenticación con Laravel Sanctum.

### 6.2. Independencia de las sesiones

Cada prueba de Playwright utiliza un contexto de navegador independiente. Sin embargo, diferentes contextos pueden partir de las mismas cookies cuando utilizan un mismo archivo `storageState`.

Esto significa que compartir un estado no implica compartir el contexto del navegador, pero sí puede implicar utilizar el mismo identificador de sesión del servidor.

Cuando un escenario cierra sesión, Laravel invalida la sesión correspondiente. Por esta razón, los escenarios SES-02 y SES-05 utilizan estados independientes, evitando afectar las sesiones utilizadas por otros escenarios.

## 7. Cobertura actual

La suite automatizada cuenta actualmente con **49 escenarios funcionales**, distribuidos en cinco grupos.

Adicionalmente, Playwright ejecuta una prueba de preparación de sesiones de autenticación, por lo que el listado completo contiene 50 pruebas.

### 7.1. Inicio de sesión (AUTH)

Archivo: `tests/e2e/auth/login.spec.ts`

Contiene ocho escenarios identificados mediante el prefijo `AUTH`.

| Código | Escenario |
|---|---|
| AUTH-01 | Acceso al formulario de inicio de sesión. |
| AUTH-02 | Validación cuando ambos campos están vacíos. |
| AUTH-03 | Validación cuando solamente se introduce el usuario. |
| AUTH-04 | Validación cuando solamente se introduce la contraseña. |
| AUTH-05 | Rechazo de credenciales incorrectas. |
| AUTH-06 | Mostrar y ocultar la contraseña. |
| AUTH-07 | Inicio de sesión como dueño. |
| AUTH-08 | Inicio de sesión como empleado. |

Estos escenarios verifican las validaciones del formulario, el comportamiento de autenticación y la identificación del rol correspondiente.

### 7.2. Gestión de sesión (SES)

Archivo: `tests/e2e/session/session.spec.ts`

Contiene seis escenarios identificados mediante el prefijo `SES`.

| Código | Escenario |
|---|---|
| SES-01 | Recuperación de la sesión al recargar la página. |
| SES-02 | Cierre de sesión. |
| SES-03 | Restricción de acceso al login cuando el usuario ya está autenticado. |
| SES-04 | Redirección al login cuando se intenta acceder al área administrativa sin autenticación. |
| SES-05 | Restricción de acceso al área administrativa después de cerrar sesión. |
| SES-06 | Inicio correcto de la aplicación cuando no existe una sesión válida. |

Estos escenarios comprueban la persistencia de la autenticación, el comportamiento de las rutas protegidas y la respuesta de la aplicación cuando Laravel no reconoce una sesión válida.

### 7.3. Cambio de contraseña (CP)

Archivo: `tests/e2e/auth/change-password.spec.ts`

Contiene siete escenarios identificados mediante el prefijo `CP`.

| Código | Escenario |
|---|---|
| CP-01 | Acceso al formulario de cambio de contraseña. |
| CP-02 | Validación cuando los tres campos están vacíos. |
| CP-03 | Validación de la longitud mínima de la nueva contraseña. |
| CP-04 | Validación de la presencia de al menos un número. |
| CP-05 | Validación de la presencia de al menos un carácter especial. |
| CP-06 | Validación de coincidencia entre la nueva contraseña y su confirmación. |
| CP-07 | Validación para impedir que la nueva contraseña sea igual a la actual. |

Estos escenarios verifican que el formulario impida continuar cuando los datos no cumplen las condiciones establecidas para el cambio de contraseña.

### 7.4. Usuarios administrativos: registro (AU)

Archivo: `tests/e2e/admin-users/register-admin-user.spec.ts`

Contiene diecinueve escenarios identificados mediante el prefijo `AU`.

Estos escenarios verifican el proceso de registro de usuarios administrativos, las validaciones del formulario y las restricciones de acceso del módulo.

| Código | Escenario |
|---|---|
| AU-01 a AU-11 | Acceso al módulo, apertura del formulario, campos obligatorios, validaciones de usuario y contraseña, confirmación, registro exitoso y rechazo de usuarios duplicados. |
| AU-12 | Cancelación del registro mediante el botón correspondiente. |
| AU-13 | Cierre del modal de registro. |
| AU-14 | Mostrar y ocultar las contraseñas. |
| AU-15 | Selección del rol del usuario administrativo. |
| AU-16 | Selección del estado inicial de la cuenta. |
| AU-17 | Registro de un usuario con rol Dueño y estado Inactivo, y rechazo de su inicio de sesión. |
| AU-18 | Validación de la longitud máxima de la contraseña. |
| AU-19 | Restricción de acceso al módulo de usuarios administrativos para usuarios con rol Empleado. |

Estos escenarios comprueban que el registro se realice de acuerdo con las reglas establecidas, que los usuarios inactivos no puedan autenticarse y que el acceso al módulo esté limitado al rol Dueño, incluso cuando se intenta acceder mediante la URL directa.

### 7.5. Usuarios administrativos: consulta (AUC)

Archivo: `tests/e2e/admin-users/consult-admin-users.spec.ts`

Contiene nueve escenarios identificados mediante el prefijo `AUC`.

Estos escenarios verifican la consulta de los usuarios administrativos registrados, la presentación de la información y el funcionamiento de los mecanismos de búsqueda y paginación.

| Código | Escenario |
|---|---|
| AUC-01 | El dueño puede consultar los usuarios administrativos registrados. |
| AUC-02 | La tabla muestra las columnas correspondientes a los usuarios administrativos. |
| AUC-03 | La tabla muestra correctamente la información de los usuarios administrativos. |
| AUC-04 | El dueño puede buscar usuarios administrativos por su nombre de usuario. |
| AUC-05 | El buscador muestra el estado vacío cuando no encuentra usuarios. |
| AUC-06 | El dueño puede navegar a la página siguiente de usuarios administrativos. |
| AUC-07 | El dueño puede regresar a la página anterior de usuarios administrativos. |
| AUC-08 | La búsqueda reinicia la paginación a la primera página. |
| AUC-09 | La tabla diferencia visualmente usuarios activos e inactivos. |

Estos escenarios comprueban que la información de los usuarios administrativos se presente correctamente y que las funcionalidades de búsqueda, paginación e identificación de estados funcionen de acuerdo con lo esperado.

### 7.6. Resumen de cobertura

La distribución actual de los escenarios automatizados es la siguiente:

| Grupo funcional | Cantidad |
|---|---:|
| Inicio de sesión (AUTH) | 8 |
| Gestión de sesión (SES) | 6 |
| Cambio de contraseña (CP) | 7 |
| Registro de usuarios administrativos (AU) | 19 |
| Consulta de usuarios administrativos (AUC) | 9 |
| **Total de escenarios funcionales** | **49** |
| Preparación de sesiones (setup) | 1 |
| **Total de pruebas Playwright** | **50** |

La cobertura se ampliará progresivamente conforme se implementen los demás módulos funcionales de GymFlow.

## 8. Ejecución de las pruebas

Las pruebas se ejecutan desde la raíz del proyecto mediante los comandos de Playwright.

### 8.1. Ejecutar toda la suite

```bash
npx playwright test
```

Este comando ejecuta el proceso de preparación de sesiones y posteriormente los escenarios E2E.

### 8.2. Listar los escenarios disponibles

```bash
npx playwright test --list
```

Permite consultar los archivos de prueba y los escenarios registrados por Playwright sin ejecutarlos.

### 8.3. Ejecutar un archivo específico

Para ejecutar únicamente las pruebas de inicio de sesión:

```bash
npx playwright test tests/e2e/auth/login.spec.ts
```

Para ejecutar las pruebas de cambio de contraseña:

```bash
npx playwright test tests/e2e/auth/change-password.spec.ts
```

Para ejecutar las pruebas de registro de usuarios administrativos:

```bash
npx playwright test tests/e2e/admin-users/register-admin-user.spec.ts
```

Para ejecutar las pruebas de consulta de usuarios administrativos:

```bash
npx playwright test tests/e2e/admin-users/consult-admin-users.spec.ts
```

También es posible ejecutar un escenario específico utilizando su identificador. Por ejemplo, para AU-17:

```bash
npx playwright test tests/e2e/admin-users/register-admin-user.spec.ts -g "AU-17"
```

Para ejecutar las pruebas de sesión:

```bash
npx playwright test tests/e2e/session/session.spec.ts
```

### 8.4. Mostrar el navegador durante la ejecución

```bash
npx playwright test --headed
```

Esta opción permite observar las interacciones realizadas por Playwright en el navegador.

### 8.5. Abrir la interfaz de Playwright

```bash
npx playwright test --ui
```

Permite ejecutar y consultar los escenarios mediante la interfaz interactiva de Playwright.

### 8.6. Consultar el informe HTML

Después de ejecutar las pruebas, se puede abrir el informe mediante:

```bash
npx playwright show-report
```

El informe permite consultar el resultado de cada escenario e identificar las pruebas que finalizaron correctamente o presentaron errores.

## 9. Variables de entorno y seguridad

Las pruebas utilizan variables de entorno independientes de las utilizadas para ejecutar la aplicación durante el desarrollo.

Estas variables se definen en `.env.test.local`, tomando como referencia la plantilla `.env.example.test`.

Entre las variables utilizadas se encuentran:

| Variable | Propósito |
|---|---|
| `E2E_BASE_URL` | Dirección base del frontend utilizado durante las pruebas. |
| `E2E_OWNER_USERNAME` | Usuario de la cuenta de prueba con rol de dueño. |
| `E2E_OWNER_PASSWORD` | Contraseña de la cuenta de prueba con rol de dueño. |
| `E2E_EMPLOYEE_USERNAME` | Usuario de la cuenta de prueba con rol de empleado. |
| `E2E_EMPLOYEE_PASSWORD` | Contraseña de la cuenta de prueba con rol de empleado. |

Se deben tener en cuenta las siguientes consideraciones:

- No incluir credenciales directamente en los archivos de prueba.
- No publicar el contenido de `.env.test.local`.
- No incorporar los estados de autenticación al control de versiones.
- Mantener `playwright/.auth/` excluido mediante `.gitignore`.
- Utilizar cuentas destinadas a pruebas y no credenciales de usuarios reales.

Los archivos de estado de autenticación contienen cookies de sesión y deben tratarse como información sensible.

## 10. Resultados y mantenimiento

La suite automatizada permite comprobar de manera recurrente los flujos implementados y detectar comportamientos inesperados después de realizar modificaciones en el frontend o el backend.

Cuando se incorporen nuevas funcionalidades, se deberán agregar los escenarios E2E correspondientes y mantener la organización por módulos.

Asimismo, cuando cambien las reglas de negocio, las validaciones o los flujos de navegación, deberán revisarse los escenarios relacionados para conservar su correspondencia con el comportamiento esperado del sistema.

La cobertura automatizada se ampliará progresivamente conforme se implementen los demás módulos funcionales de GymFlow.