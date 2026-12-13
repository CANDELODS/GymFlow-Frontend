# Autenticación

Documentación técnica del módulo de autenticación de GymFlow Frontend.

## 1. Descripción general

El módulo de autenticación permite que los usuarios administrativos autorizados accedan a GymFlow mediante sus credenciales.

La autenticación se realiza mediante Laravel Sanctum, utilizando el mecanismo de sesiones basado en cookies para aplicaciones SPA.

El módulo es responsable de gestionar el inicio y cierre de sesión, recuperar la sesión existente, mantener la información del usuario autenticado y comunicar los resultados de las operaciones a la interfaz.

Los roles administrativos contemplados son:

| Rol | Identificador |
|---|---|
| Dueño | `dueno` |
| Empleado | `empleado` |

## 2. Estructura del módulo

Los archivos relacionados con la autenticación se organizan de la siguiente manera:

```text
src/
├── modules/
│   └── auth/
│       ├── components/
│       │   └── LoginForm.vue
│       ├── composables/
│       │   └── useLoginValidation.ts
│       ├── services/
│       │   └── authService.ts
│       ├── types/
│       │   └── auth.ts
│       └── views/
│           └── LoginView.vue
├── services/
│   └── api.ts
└── stores/
    └── auth.ts
```

### 2.1. Responsabilidad de los archivos

| Archivo | Responsabilidad |
|---|---|
| `LoginForm.vue` | Presenta el formulario de inicio de sesión, administra sus campos y realiza las validaciones locales. |
| `useLoginValidation.ts` | Encapsula la lógica de validación de los campos del formulario. |
| `LoginView.vue` | Coordina el proceso de inicio de sesión, gestiona los errores y realiza la redirección correspondiente. |
| `authService.ts` | Centraliza las solicitudes HTTP relacionadas con la autenticación. |
| `auth.ts` (types) | Define los roles, las estructuras de usuario, las credenciales y las respuestas de validación. |
| `api.ts` | Proporciona la instancia centralizada de Axios utilizada para comunicarse con Laravel. |
| `auth.ts` (store) | Administra el estado global de autenticación mediante Pinia. |

## 3. Comunicación con el backend

La comunicación se realiza mediante la instancia de Axios definida en `src/services/api.ts`.

Esta instancia centraliza la configuración necesaria para las solicitudes HTTP:

- Dirección base del backend mediante `VUE_APP_API_URL`.
- Envío de credenciales mediante `withCredentials`.
- Configuración de `withXSRFToken` para el envío del token CSRF.
- Encabezados `Accept` y `Content-Type` para trabajar con respuestas y solicitudes JSON.

La autenticación utiliza los siguientes endpoints:

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/sanctum/csrf-cookie` | Obtiene la cookie necesaria para la protección CSRF. |
| `POST` | `/login` | Envía las credenciales para iniciar sesión. |
| `GET` | `/api/user` | Obtiene la información del usuario autenticado. |
| `POST` | `/logout` | Cierra la sesión del usuario. |

La configuración de Axios y los endpoints utilizados permiten mantener la comunicación centralizada y consistente con el backend.

## 4. Tipos de datos

Los tipos relacionados con la autenticación se encuentran definidos en `src/modules/auth/types/auth.ts`.

### 4.1. UserRole

Representa los roles disponibles para los usuarios administrativos:

```ts
export type UserRole = "dueno" | "empleado";
```

Se utiliza un tipo de unión para limitar los valores permitidos a los roles definidos por el sistema.

### 4.2. AuthenticatedUser

Representa la información del usuario administrativo autenticado:

```ts
export interface AuthenticatedUser {
  id_usuario: number;
  usuario: string;
  rol: UserRole;
  activo: boolean;
  created_at: string;
  updated_at: string;
}
```

Esta estructura corresponde con la información devuelta por el endpoint `/api/user`.

### 4.3. LoginCredentials

Define los datos necesarios para iniciar sesión:

```ts
export interface LoginCredentials {
  usuario: string;
  password: string;
  remember?: boolean;
}
```

La propiedad `remember` es opcional y permite representar el parámetro de persistencia de sesión cuando corresponda.

### 4.4. ValidationErrorResponse

Define la estructura de las respuestas de error de validación proporcionadas por Laravel:

```ts
export interface ValidationErrorResponse {
  message: string;
  errors: Record<string, string[]>;
}
```

Permite identificar los errores asociados a los campos enviados y presentar mensajes comprensibles en el formulario.

## 5. Servicio de autenticación

El archivo `authService.ts` centraliza las operaciones de autenticación y utiliza la instancia compartida de Axios.

Sus métodos son:

| Método | Descripción |
|---|---|
| `getCsrfCookie()` | Solicita la cookie CSRF a Laravel Sanctum. |
| `login(credentials)` | Obtiene la cookie CSRF y posteriormente envía las credenciales. |
| `getAuthenticatedUser()` | Consulta la información del usuario autenticado. |
| `logout()` | Solicita el cierre de sesión al backend. |

El método `login()` ejecuta primero la solicitud de la cookie CSRF y después envía las credenciales mediante `POST /login`.

Una vez completado el inicio de sesión, el store consulta `/api/user` para obtener la información del usuario autenticado.

## 6. Gestión del estado con Pinia

El estado global de autenticación se administra mediante el store definido en `src/stores/auth.ts`.

El store utiliza la sintaxis de composición de Pinia y mantiene las siguientes propiedades:

### 6.1. State

| Propiedad | Tipo | Descripción |
|---|---|---|
| `user` | `AuthenticatedUser \| null` | Contiene la información del usuario autenticado o `null` cuando no existe un usuario autenticado. |
| `isLoading` | `boolean` | Indica si hay una operación de autenticación en curso. |
| `isInitialized` | `boolean` | Indica si ya se realizó la comprobación inicial de la sesión. |

### 6.2. Getter

| Propiedad | Descripción |
|---|---|
| `isAuthenticated` | Determina si existe un usuario autenticado comprobando que `user` no sea `null`. |

### 6.3. Actions

| Acción | Descripción |
|---|---|
| `login(credentials)` | Inicia sesión y obtiene la información del usuario autenticado. |
| `logout()` | Cierra la sesión y elimina el usuario del estado global. |
| `restoreSession()` | Comprueba si existe una sesión válida y recupera la información del usuario. |

Las acciones utilizan `isLoading` para indicar el estado de las operaciones y garantizar que este indicador se restablezca mediante bloques `finally`.

Durante `restoreSession()`, si Laravel responde con un código HTTP `401` o `403`, el usuario se considera no autenticado. Los demás errores se propagan para que puedan gestionarse en el proceso de inicialización de la aplicación.

## 7. Flujo de inicio de sesión

El proceso de inicio de sesión comienza cuando el usuario completa el formulario presentado por `LoginForm.vue`.

El flujo general es el siguiente:

```text
Usuario administrativo
        │
        ▼
   LoginForm.vue
        │
        ▼
 Validación local
        │
        ├── Formulario inválido
        │       │
        │       ▼
        │  Mostrar errores
        │
        └── Formulario válido
                │
                ▼
        Emitir evento submit
                │
                ▼
          LoginView.vue
                │
                ▼
          auth Store
                │
                ▼
         authService.login()
                │
                ├── GET /sanctum/csrf-cookie
                │
                └── POST /login
                        │
                        ▼
                  Laravel Sanctum
                        │
                        ▼
              authService.getAuthenticatedUser()
                        │
                        ▼
                  GET /api/user
                        │
                        ▼
                  Actualizar user
                        │
                        ▼
              Redirección al área
                 administrativa
```

### 7.1. Validación del formulario

`LoginForm.vue` administra los campos de usuario y contraseña.

Antes de emitir el evento de envío, utiliza `useLoginValidation.ts` para comprobar que los datos cumplan las validaciones locales establecidas.

Cuando los datos son válidos, el componente emite el evento `submit` con las credenciales correspondientes.

`LoginView.vue` recibe el evento y ejecuta el proceso de autenticación mediante el store.

### 7.2. Manejo de errores

Si el backend rechaza las credenciales o devuelve errores de validación, `LoginView.vue` procesa la respuesta y establece el mensaje que debe mostrarse en el formulario.

Se contemplan los siguientes casos:

- Errores asociados al campo de usuario.
- Errores asociados al campo de contraseña.
- Mensajes generales proporcionados por Laravel.
- Errores inesperados durante la comunicación con el backend.

El mensaje de error se transmite a `LoginForm.vue` mediante una propiedad (`prop`).

### 7.3. Redirección después del inicio de sesión

Cuando la autenticación es exitosa, `LoginView.vue` consulta el parámetro `redirect` de la ruta.

Si existe una ruta interna válida, el usuario es redirigido a ella. En caso contrario, se dirige al área administrativa mediante la ruta identificada con el nombre `admin`.

## 8. Recuperación de sesión

La aplicación recupera la sesión existente al iniciar, evitando que el usuario tenga que autenticarse nuevamente cada vez que recarga la página.

Este proceso se ejecuta desde `main.ts`, antes de montar la aplicación.

El flujo es el siguiente:

```text
       main.ts
          │
          ▼
     Crear Pinia
          │
          ▼
   Obtener auth Store
          │
          ▼
  restoreSession()
          │
          ▼
 getAuthenticatedUser()
          │
          ▼
    GET /api/user
          │
          ▼
     Laravel
          │
          ├── Sesión válida
          │       │
          │       ▼
          │   Guardar usuario
          │
          └── Sesión no válida
                  │
                  ▼
             user = null
                  │
                  ▼
       Finalizar inicialización
                  │
                  ▼
        Incorporar Router
                  │
                  ▼
          Montar aplicación
```

El proceso permite que Pinia disponga de la información de autenticación antes de que Vue Router comience a gestionar la navegación.

Cuando la sesión no es válida, el store mantiene `user` en `null`, por lo que las rutas protegidas podrán aplicar las restricciones correspondientes.

## 9. Flujo de cierre de sesión

El cierre de sesión se inicia desde la interfaz administrativa mediante la acción correspondiente.

El proceso es el siguiente:

1. Se ejecuta la acción `logout()` del store.
2. El store solicita el cierre de sesión mediante `authService.logout()`.
3. El servicio envía una solicitud `POST /logout` al backend.
4. Cuando la operación finaliza correctamente, el store establece `user` en `null`.
5. La aplicación redirige al usuario a la vista de inicio de sesión.

Si ocurre un error durante la solicitud, este se propaga para que pueda gestionarse desde el componente que inició la operación.

## 10. Integración con Vue Router

El módulo de autenticación trabaja junto con Vue Router para controlar el acceso a las rutas de la aplicación.

Las rutas utilizan metadatos para establecer las restricciones de navegación:

| Metadato | Propósito |
|---|---|
| `guestOnly` | Restringe el acceso a vistas destinadas exclusivamente a usuarios no autenticados. |
| `requiresAuth` | Indica que una ruta requiere una sesión autenticada. |
| `roles` | Permite definir los roles autorizados para acceder a una ruta. |

El guard global consulta el store de autenticación para determinar si el usuario puede continuar con la navegación.

Cuando un usuario no autenticado intenta acceder a una ruta protegida, es redirigido al inicio de sesión y la ruta solicitada se conserva mediante el parámetro `redirect`.

Las restricciones del frontend tienen como finalidad controlar la navegación y la experiencia de usuario. La validación definitiva de permisos y el acceso a los recursos protegidos corresponden al backend.

## 11. Consideraciones de seguridad

La autenticación del frontend se apoya en las siguientes medidas:

- Utilización de Laravel Sanctum para gestionar sesiones mediante cookies.
- Obtención de la cookie CSRF antes de enviar las credenciales.
- Envío de credenciales y cookies mediante la configuración centralizada de Axios.
- Recuperación de la información del usuario mediante un endpoint protegido.
- Control de navegación según el estado de autenticación y el rol del usuario.
- Validación de permisos en el backend para las operaciones protegidas.

El estado de autenticación almacenado en Pinia se mantiene en memoria y se recupera desde el backend al iniciar la aplicación. No se utiliza como mecanismo de persistencia de credenciales.

## 12. Estado actual del módulo

Actualmente, el módulo contempla las siguientes funcionalidades:

| Funcionalidad | Estado |
|---|---|
| Formulario de inicio de sesión | Implementado |
| Validación local de credenciales | Implementado |
| Inicio de sesión mediante Laravel Sanctum | Implementado |
| Consulta del usuario autenticado | Implementado |
| Gestión del estado de autenticación con Pinia | Implementado |
| Recuperación de sesión al recargar la aplicación | Implementado |
| Cierre de sesión | Implementado |
| Manejo de errores de autenticación | Implementado |
| Control de navegación según autenticación y roles | Implementado |
| Cambio de contraseña | Pendiente de implementación en el frontend |

Las funcionalidades pendientes se incorporarán conforme avance el desarrollo del frontend, respetando los endpoints y las reglas de negocio definidas por el backend.