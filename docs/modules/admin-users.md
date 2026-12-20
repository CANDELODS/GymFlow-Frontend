# Usuarios administrativos

## 1. Descripción general

El módulo de usuarios administrativos permite al usuario con rol **Dueño** registrar nuevas cuentas administrativas dentro de GymFlow.

Durante el registro se establece el nombre de usuario, el rol que tendrá la cuenta y su estado inicial. También se definen y confirman las credenciales de acceso.

El módulo contempla dos roles administrativos:

- **Dueño:** usuario con permisos de administración del sistema.
- **Empleado:** usuario con permisos operativos, sin acceso a las funcionalidades exclusivas del Dueño.

El acceso al módulo está restringido al rol Dueño. Esta restricción se aplica tanto en la navegación de la interfaz como en la protección de las rutas.

## 2. Estructura del módulo

Los archivos del módulo se encuentran organizados dentro de `src/modules/admin-users/`:

```text
admin-users/
├── components/
│   └── AdminUserRegistrationModal.vue
├── composables/
│   └── useAdminUserValidation.ts
├── services/
│   └── adminUserService.ts
├── types/
│   └── adminUser.ts
└── views/
    └── AdminUsersView.vue
```

### 2.1. components/

Contiene los componentes visuales específicos del módulo.

- **AdminUserRegistrationModal.vue:** modal que presenta el formulario de registro de usuarios administrativos. Permite introducir las credenciales, seleccionar el rol y establecer el estado inicial de la cuenta. También gestiona la visualización de la contraseña y comunica los eventos de cierre y envío del formulario a la vista principal.

### 2.2. composables/

Contiene la lógica reutilizable relacionada con el formulario.

- **useAdminUserValidation.ts:** concentra las reglas de validación de los campos del formulario, incluyendo el nombre de usuario, la contraseña y su confirmación. Expone los errores correspondientes y permite comprobar si los datos cumplen las condiciones establecidas antes de realizar el registro.

### 2.3. services/

Contiene las funciones responsables de la comunicación con el backend.

- **adminUserService.ts:** implementa la solicitud HTTP para registrar un usuario administrativo mediante el endpoint `POST /api/usuarios-administrativos`, utilizando la instancia de Axios configurada en la aplicación.

### 2.4. types/

Contiene las definiciones de tipos e interfaces utilizadas por el módulo.

- **adminUser.ts:** define el tipo `AdminUserRole`, la interfaz `RegisterAdminUserData`, que representa los datos enviados durante el registro, y la interfaz `AdminUser`, que representa la información del usuario administrativo devuelta por el backend.

### 2.5. views/

Contiene las vistas principales del módulo.

- **AdminUsersView.vue:** coordina el proceso de registro. Gestiona la apertura y cierre del modal, ejecuta el servicio de registro, controla el estado de carga y presenta los mensajes de éxito o error devueltos durante la operación.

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

## 4. Comunicación con el backend

El módulo utiliza el servicio `adminUserService.ts` para enviar los datos del formulario al backend.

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

El servicio utiliza la instancia centralizada de Axios, conservando la configuración de comunicación y manejo de respuestas de la aplicación.

### 4.1. Gestión de respuestas

La vista `AdminUsersView.vue` se encarga de gestionar el resultado de la solicitud:

- **Carga:** mientras se procesa el registro, se controla el estado de carga del formulario para evitar envíos repetidos.
- **Éxito:** se presenta una notificación de confirmación y el modal se cierra automáticamente después de un intervalo de tiempo.
- **Error:** se comunica al modal el mensaje correspondiente para que pueda mostrarse al usuario y corregir los datos cuando sea necesario.

## 5. Control de acceso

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

## 6. Pruebas E2E

El módulo cuenta con pruebas automatizadas de extremo a extremo implementadas mediante Playwright.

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

Los escenarios AU-17 y AU-19 verifican específicamente las restricciones relacionadas con el estado de la cuenta y los permisos de acceso.

## 7. Consideraciones

- El registro de usuarios administrativos solo puede ser realizado por un usuario con rol Dueño.
- Las cuentas pueden registrarse inicialmente como Activas o Inactivas.
- El registro no implica que una cuenta Inactiva pueda autenticarse.
- La interfaz implementa validaciones para mejorar la experiencia del usuario, mientras que el backend conserva la responsabilidad de validar y autorizar las operaciones.
- El módulo implementa actualmente el registro de usuarios administrativos; otras operaciones de gestión podrán incorporarse conforme avance el desarrollo del frontend.