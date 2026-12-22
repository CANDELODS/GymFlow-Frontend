# Usuarios administrativos

## 1. Descripción general

El módulo de usuarios administrativos permite al usuario con rol **Dueño** gestionar las cuentas administrativas de GymFlow.

Actualmente, el módulo implementa el registro y la consulta de usuarios administrativos. Durante el registro se establece el nombre de usuario, el rol que tendrá la cuenta y su estado inicial. También se definen y confirman las credenciales de acceso.

La consulta permite visualizar los usuarios administrativos registrados, conocer sus roles y estados, buscar cuentas mediante el nombre de usuario y navegar entre los resultados mediante paginación.

El módulo contempla dos roles administrativos:

- **Dueño:** usuario con permisos de administración del sistema.
- **Empleado:** usuario con permisos operativos, sin acceso a las funcionalidades exclusivas del Dueño.

El acceso al módulo está restringido al rol Dueño. Esta restricción se aplica tanto en la navegación de la interfaz como en la protección de las rutas.

## 2. Estructura del módulo

Los archivos del módulo se encuentran organizados dentro de `src/modules/admin-users/`:

```text
admin-users/
├── components/
│   ├── AdminUserRegistrationModal.vue
│   └── AdminUsersTable.vue
├── composables/
│   └── useAdminUserValidation.ts
├── services/
│   └── adminUserService.ts
├── types/
│   └── adminUser.ts
└── views/
    └── AdminUsersView.vue
```

Los estilos específicos del módulo se encuentran organizados en `src/scss/paginas/admin-users/`:

```text
admin-users/
├── _admin-users-table.scss
├── _admin-users-view.scss
├── _admin-user-registration-modal.scss
└── _index.scss
```

### 2.1. components/

Contiene los componentes visuales específicos del módulo.

- **AdminUserRegistrationModal.vue:** modal que presenta el formulario de registro de usuarios administrativos. Permite introducir las credenciales, seleccionar el rol y establecer el estado inicial de la cuenta. También gestiona la visualización de la contraseña y comunica los eventos de cierre y envío del formulario a la vista principal.
- **AdminUsersTable.vue:** componente encargado de mostrar los usuarios administrativos en una tabla. Presenta el nombre de usuario, rol, estado y acciones disponibles. También incorpora los controles de paginación y comunica al componente padre los cambios de página mediante eventos.

Los controles de edición y cambio de estado se encuentran incorporados visualmente, pero su funcionalidad se desarrollará en una etapa posterior.

### 2.2. composables/

Contiene la lógica reutilizable relacionada con el formulario.

- **useAdminUserValidation.ts:** concentra las reglas de validación de los campos del formulario, incluyendo el nombre de usuario, la contraseña y su confirmación. Expone los errores correspondientes y permite comprobar si los datos cumplen las condiciones establecidas antes de realizar el registro.

### 2.3. services/

Contiene las funciones responsables de la comunicación con el backend.

- **adminUserService.ts:** centraliza las operaciones HTTP relacionadas con los usuarios administrativos. Implementa el registro mediante `POST /api/usuarios-administrativos` y la consulta mediante `GET /api/usuarios-administrativos`, enviando los parámetros de búsqueda y paginación cuando corresponde.

### 2.4. types/

Contiene las definiciones de tipos e interfaces utilizadas por el módulo.

- **adminUser.ts:** define el tipo `AdminUserRole`, la interfaz `RegisterAdminUserData`, que representa los datos enviados durante el registro, y la interfaz `AdminUser`, que representa la información del usuario administrativo devuelta por el backend.

También incluye los tipos `AdminUsersFilters`, `AdminUsersPagination` y `AdminUsersResponse`, utilizados para representar los filtros de consulta, los metadatos de paginación y la respuesta de la consulta de usuarios.

### 2.5. views/

Contiene las vistas principales del módulo.

- **AdminUsersView.vue:** coordina las operaciones del módulo. Gestiona la apertura y cierre del modal de registro, ejecuta las solicitudes de registro y consulta, controla los estados de carga y presenta los mensajes de éxito o error. También administra el término de búsqueda y la navegación entre páginas.

## 3. Registro de usuarios administrativos

El proceso de registro se realiza mediante un formulario presentado en un modal.

Los campos disponibles son:

| Campo | Descripción |
|---|---|
| Usuario | Nombre de usuario de la nueva cuenta administrativa. |
| Rol | Permite seleccionar entre Dueño y Empleado. |
| Estado | Permite establecer la cuenta como Activa o Inactiva. |
| Contraseña | Contraseña que utilizará el usuario para autenticarse. |
| Confirmar contraseña | Permite verificar que la contraseña introducida coincida con su confirmación. |

El rol inicial seleccionado es Empleado y el estado inicial es Activo. Ambos valores pueden modificarse antes de enviar el formulario.

### 3.1. Validaciones del formulario

El formulario implementa validaciones en el frontend para proporcionar retroalimentación inmediata antes de enviar la solicitud al backend.

**Usuario**

- Es obligatorio.
- Debe contener entre 5 y 100 caracteres.
- Debe ser único dentro del sistema.

**Contraseña**

- Es obligatoria.
- Debe contener al menos 8 caracteres.
- No puede superar los 255 caracteres.
- Debe incluir al menos un número.
- Debe incluir al menos un carácter especial que no sea un espacio en blanco.

**Confirmación de contraseña**

- Es obligatoria.
- Debe coincidir con la contraseña introducida.

Las validaciones de unicidad y las reglas definitivas de los datos también son verificadas por el backend.

### 3.2. Selección del rol y estado

El formulario permite seleccionar el rol y el estado inicial de la cuenta mediante controles de selección.

Los valores disponibles son:

| Campo | Valores permitidos |
|---|---|
| Rol | `dueno`, `empleado` |
| Estado | `true`, `false` |

Una cuenta registrada como Inactiva no puede iniciar sesión en el sistema.

## 4. Consulta de usuarios administrativos

La consulta permite al Dueño visualizar las cuentas administrativas registradas en GymFlow.

La información se presenta mediante una tabla con las siguientes columnas:

| Columna | Descripción |
|---|---|
| Usuario | Nombre de usuario de la cuenta administrativa. |
| Rol | Rol asignado a la cuenta: Dueño o Empleado. |
| Estado | Indica si la cuenta se encuentra Activa o Inactiva. |
| Acciones | Contiene los controles visuales destinados a las operaciones de edición y cambio de estado. |

Los roles y estados se representan mediante etiquetas visuales diferenciadas para facilitar su identificación.

Los usuarios inactivos también cuentan con una diferenciación visual en sus filas, permitiendo reconocer rápidamente las cuentas que no pueden autenticarse.

### 4.1. Búsqueda de usuarios

La vista incorpora un campo de búsqueda que permite filtrar los usuarios administrativos mediante su nombre de usuario.

El comportamiento de búsqueda contempla las siguientes características:

- El término introducido se envía al backend como parámetro `usuario`.
- La búsqueda se ejecuta después de un intervalo de espera de 400 milisegundos desde la última modificación del campo.
- El backend realiza la búsqueda utilizando coincidencias parciales en el nombre de usuario.
- Cuando cambia el término de búsqueda, la paginación se reinicia a la primera página.
- Cuando no existen coincidencias, la tabla presenta el estado correspondiente sin resultados.

### 4.2. Paginación

La consulta utiliza paginación del lado del servidor, evitando recuperar todos los registros en una única solicitud.

La tabla presenta cinco usuarios por página y permite navegar entre los resultados mediante los controles Anterior y Siguiente.

La información de paginación incluye:

- Página actual.
- Número total de páginas.
- Cantidad total de usuarios registrados.
- Rango de registros mostrados en la página actual.

Cuando se cambia de página, el frontend solicita al backend los registros correspondientes. Los controles de navegación se habilitan o deshabilitan según la página actual y la disponibilidad de resultados.

Al realizar una nueva búsqueda, la paginación vuelve a la primera página para mostrar los resultados filtrados desde el inicio.

## 5. Comunicación con el backend

El módulo utiliza el servicio `adminUserService.ts` para centralizar las solicitudes relacionadas con la gestión de usuarios administrativos.

### 5.1. Registro de usuarios

**Endpoint:**

```http
POST /api/usuarios-administrativos
```

**Estructura de los datos enviados:**

```json
{
  "usuario": "nuevo_usuario",
  "password": "Password123!",
  "password_confirmation": "Password123!",
  "rol": "empleado",
  "activo": true
}
```

El backend valida los datos recibidos y crea la cuenta administrativa cuando cumplen las condiciones establecidas.

La respuesta incluye la información del usuario registrado:

- `id_usuario`
- `usuario`
- `rol`
- `activo`

### 5.2. Consulta de usuarios

**Endpoint:**

```http
GET /api/usuarios-administrativos
```

La solicitud admite los siguientes parámetros:

| Parámetro | Tipo | Descripción |
|---|---|---|
| `usuario` | String | Filtro opcional para buscar coincidencias en el nombre de usuario. |
| `page` | Integer | Número de página que se desea consultar. |

**Ejemplo de solicitud sin filtros:**

```http
GET /api/usuarios-administrativos
```

**Ejemplo de solicitud con búsqueda y paginación:**

```http
GET /api/usuarios-administrativos?usuario=admin&page=1
```

El backend realiza la consulta y devuelve los usuarios ordenados por nombre de usuario, junto con los metadatos de paginación.

La respuesta contiene una colección de usuarios y la información necesaria para gestionar la navegación entre páginas.

Cada usuario incluye los siguientes campos:

- `id_usuario`
- `usuario`
- `rol`
- `activo`

Los metadatos de paginación incluyen información como la página actual, última página, cantidad de registros por página, total de resultados y rango de registros mostrados.

### 5.3. Autorización de las solicitudes

Las operaciones del módulo están protegidas mediante autenticación y autorización en el backend.

Las solicitudes requieren una sesión autenticada y un usuario administrativo activo con rol Dueño.

De esta manera, las restricciones de acceso no dependen exclusivamente de los controles visuales del frontend.

### 5.4. Gestión de respuestas

La vista `AdminUsersView.vue` gestiona las respuestas de las operaciones realizadas mediante el servicio:

**Registro:**

- **Carga:** mientras se procesa el registro, se controla el estado de carga del formulario para evitar envíos repetidos.
- **Éxito:** se presenta una notificación de confirmación, se cierra el modal y se actualiza la tabla.
- **Error:** se comunica al modal el mensaje correspondiente para que pueda mostrarse al usuario y corregir los datos cuando sea necesario.

**Consulta:**

- **Carga:** se controla el estado de carga mientras se recuperan los registros.
- **Éxito:** se actualizan los usuarios mostrados y los metadatos de paginación.
- **Error:** se presenta un mensaje cuando no es posible recuperar los usuarios administrativos.

## 6. Control de acceso

El módulo está disponible exclusivamente para usuarios autenticados con rol Dueño.

La restricción se implementa en dos niveles:

**Navegación**

El componente `AdminSidebar.vue` muestra la opción de Usuarios administrativos únicamente cuando el usuario autenticado tiene rol Dueño.

**Enrutamiento**

La ruta del módulo se encuentra protegida mediante la configuración de roles permitidos:

```typescript
{
  path: 'usuarios',
  name: 'admin-users',
  component: AdminUsersView,
  meta: {
    roles: ['dueno']
  }
}
```

De esta manera, un usuario con rol Empleado no puede acceder al módulo mediante la navegación ni escribiendo directamente la URL.

El backend también mantiene sus propias restricciones de autorización para proteger las operaciones administrativas.

## 7. Pruebas E2E

El módulo cuenta con pruebas automatizadas de extremo a extremo implementadas mediante Playwright.

Las pruebas se encuentran separadas según la funcionalidad que verifican:

```text
tests/e2e/admin-users/
├── register-admin-user.spec.ts
└── consult-admin-users.spec.ts
```

### 7.1. Registro de usuarios administrativos

**Archivo:**

```text
tests/e2e/admin-users/register-admin-user.spec.ts
```

Se implementaron 19 escenarios identificados mediante los códigos AU-01 a AU-19.

Las pruebas verifican los siguientes aspectos:

- Acceso al módulo y apertura del formulario.
- Validación de campos obligatorios.
- Longitud mínima y máxima del nombre de usuario.
- Reglas de seguridad de la contraseña.
- Coincidencia de la confirmación de contraseña.
- Registro exitoso y rechazo de usuarios duplicados.
- Cancelación y cierre del modal.
- Visualización y ocultamiento de la contraseña.
- Selección del rol y estado inicial de la cuenta.
- Rechazo de autenticación de usuarios registrados como Inactivos.
- Restricción de acceso al módulo para usuarios con rol Empleado.

### 7.2. Consulta de usuarios administrativos

**Archivo:**

```text
tests/e2e/admin-users/consult-admin-users.spec.ts
```

Se implementaron nueve escenarios identificados mediante los códigos AUC-01 a AUC-09.

Las pruebas verifican los siguientes aspectos:

- Consulta inicial de usuarios administrativos.
- Estructura y columnas de la tabla.
- Visualización de la información de los usuarios.
- Búsqueda de usuarios existentes.
- Comportamiento de la búsqueda cuando no existen coincidencias.
- Navegación a la página siguiente.
- Navegación a la página anterior.
- Reinicio de la paginación al realizar una búsqueda.
- Identificación de usuarios activos e inactivos.

### 7.3. Ejecución de las pruebas

Para ejecutar exclusivamente las pruebas de registro:

```bash
npx playwright test tests/e2e/admin-users/register-admin-user.spec.ts
```

Para ejecutar exclusivamente las pruebas de consulta:

```bash
npx playwright test tests/e2e/admin-users/consult-admin-users.spec.ts
```

Para ejecutar toda la suite E2E:

```bash
npx playwright test
```

## 8. Consideraciones

- El registro y la consulta de usuarios administrativos solo pueden ser realizados por un usuario con rol Dueño.
- Las cuentas pueden registrarse inicialmente como Activas o Inactivas.
- Las cuentas Inactivas no pueden autenticarse en el sistema.
- La búsqueda se realiza mediante el nombre de usuario y es procesada por el backend.
- La paginación se gestiona del lado del servidor, mostrando cinco registros por página.
- Las validaciones del frontend mejoran la experiencia del usuario, mientras que el backend conserva la responsabilidad de validar y autorizar las operaciones.
- Los controles visuales de edición y cambio de estado se encuentran incorporados en la tabla, pero su funcionalidad no forma parte de las operaciones implementadas en esta etapa.