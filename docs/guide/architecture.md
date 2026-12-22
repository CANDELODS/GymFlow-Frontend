# Arquitectura del frontend

## 1. Enfoque arquitectónico

GymFlow Frontend utiliza una arquitectura modular organizada por funcionalidades (*feature-based architecture*).

Este enfoque permite agrupar los elementos relacionados con cada funcionalidad, facilitando su mantenimiento, reutilización y evolución a medida que se incorporan nuevos requerimientos.

La aplicación también dispone de directorios compartidos para centralizar los elementos que pueden ser utilizados por diferentes módulos, como componentes de interfaz, layouts, servicios y almacenes de estado.

## 2. Estructura del proyecto

La estructura principal del proyecto se organiza de la siguiente manera:

```text
gymflow-frontend/
├── docs/
├── public/
├── src/
│   ├── assets/
│   │   └── images/
│   ├── components/
│   │   └── navigation/
│   │       ├── AdminHeader.vue
│   │       └── AdminSidebar.vue
│   ├── layouts/
│   │   └── AdminLayout.vue
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   ├── composables/
│   │   │   ├── services/
│   │   │   ├── types/
│   │   │   └── views/
│   │   └── admin-users/
│   │       ├── components/
│   │       │   ├── AdminUserRegistrationModal.vue
│   │       │   └── AdminUsersTable.vue
│   │       ├── composables/
│   │       ├── services/
│   │       ├── types/
│   │       └── views/
│   │           └── AdminUsersView.vue
│   ├── router/
│   ├── scss/
│   │   ├── base/
│   │   ├── ui/
│   │   ├── paginas/
│   │   │   └── admin-users/
│   │   └── app.scss
│   ├── services/
│   ├── stores/
│   ├── types/
│   ├── views/
│   ├── App.vue
│   └── main.ts
├── tests/
│   └── e2e/
│       ├── admin-users/
│       │   ├── register-admin-user.spec.ts
│       │   └── consult-admin-users.spec.ts
│       ├── auth/
│       │   ├── auth.setup.ts
│       │   ├── change-password.spec.ts
│       │   └── login.spec.ts
│       └── session/
│           └── session.spec.ts
├── playwright.config.ts
├── .env.example
├── .env.example.test
├── package.json
└── vue.config.js
```

Esta estructura representa la organización actual del proyecto y podrá ampliarse conforme se implementen los demás módulos funcionales y escenarios de prueba.

## 3. Responsabilidad de los directorios

### `assets/`

Contiene los recursos estáticos de la aplicación, como imágenes, iconos y otros elementos gráficos utilizados en la interfaz.

### `components/`

Almacena componentes reutilizables a nivel global que pueden ser utilizados por diferentes módulos o vistas.

Los componentes pueden organizarse en subdirectorios según su propósito. Actualmente, el directorio `navigation/` contiene los componentes compartidos de navegación del área administrativa:

| Componente | Responsabilidad |
|---|---|
| `AdminHeader.vue` | Presenta el título de la página y la información del usuario autenticado. También contiene el menú desplegable para cerrar sesión. |
| `AdminSidebar.vue` | Presenta las opciones de navegación y adapta las opciones visibles según el rol del usuario. |

Estos componentes reciben la información necesaria mediante propiedades (`props`) y comunican las acciones al componente que los utiliza mediante eventos (`emits`).

### `layouts/`

Contiene las estructuras visuales generales de la aplicación.

Actualmente, `AdminLayout.vue` define la estructura principal del área administrativa, integrando:

- La barra lateral de navegación (`AdminSidebar`).
- El encabezado de la aplicación (`AdminHeader`).
- El área principal de contenido, donde se renderizan las vistas mediante `RouterView`.

El layout también coordina las acciones generales de la interfaz, como el cierre de sesión, utilizando el almacén de autenticación y Vue Router.

Esta organización permite mantener una estructura visual consistente entre las diferentes secciones administrativas.

### `modules/`

Agrupa las funcionalidades principales de GymFlow. Cada módulo contiene los elementos necesarios para implementar y mantener una funcionalidad específica.

La estructura interna de los módulos puede incluir:

| Directorio | Responsabilidad |
|---|---|
| `components/` | Componentes propios de la funcionalidad. |
| `composables/` | Lógica reactiva reutilizable mediante Composition API. |
| `services/` | Comunicación con el backend y operaciones relacionadas con la funcionalidad. |
| `types/` | Interfaces y tipos de TypeScript específicos del módulo. |
| `views/` | Vistas asociadas a las rutas de la funcionalidad. |

El módulo `auth/` contiene los elementos relacionados con la autenticación de usuarios, incluyendo el inicio de sesión, el cierre de sesión y el cambio de contraseña.

El módulo `admin-users/` agrupa los elementos relacionados con la gestión de usuarios administrativos. Actualmente implementa el registro y la consulta de cuentas, incluyendo la validación de los datos del formulario, la búsqueda por nombre de usuario y la paginación de resultados.

La vista `AdminUsersView.vue` coordina las operaciones del módulo y utiliza los siguientes componentes:

- `AdminUserRegistrationModal.vue`: presenta el formulario para registrar nuevas cuentas administrativas.
- `AdminUsersTable.vue`: muestra los usuarios administrativos registrados, sus roles y estados, e incorpora los controles visuales destinados a las futuras operaciones de edición y cambio de estado.

El composable `useAdminUserValidation.ts` concentra las validaciones del formulario de registro, mientras que `adminUserService.ts` gestiona la comunicación con los endpoints del backend para registrar y consultar usuarios administrativos.

El acceso a este módulo está restringido al rol Dueño, tanto mediante las opciones de navegación como mediante las restricciones de las rutas.

### `router/`

Contiene la configuración de Vue Router, incluyendo las rutas de la aplicación, sus nombres, componentes asociados y mecanismos de navegación.

También permite gestionar las restricciones de navegación según el estado de autenticación y los permisos del usuario.

### `scss/`

Contiene los estilos de la aplicación, organizados mediante Sass para facilitar su mantenimiento y reutilización.

Su estructura se divide en:

| Directorio o archivo | Responsabilidad |
|---|---|
| `base/` | Variables, mixins, estilos globales y tipografía. |
| `ui/` | Estilos de elementos y componentes de interfaz reutilizables. |
| `paginas/` | Estilos específicos de las páginas y estructuras visuales. |
| `app.scss` | Punto de entrada que reúne los estilos de la aplicación mediante `@use`. |

Los estilos se organizan en archivos parciales y se incorporan mediante las directivas `@use` y `@forward`.

### `services/`

Contiene servicios compartidos por toda la aplicación.

Aquí se centraliza la configuración de Axios y otros elementos relacionados con la comunicación con el backend.

### `stores/`

Contiene los almacenes globales de estado administrados mediante Pinia.

Se utiliza para gestionar información que necesita compartirse entre diferentes componentes o módulos, evitando centralizar innecesariamente todo el estado de la aplicación.

Actualmente, el almacén de autenticación administra la información del usuario autenticado y las operaciones relacionadas con el inicio y cierre de sesión, la recuperación de la sesión y el cambio de contraseña.

### `types/`

Almacena interfaces y tipos de TypeScript compartidos por diferentes módulos.

### `views/`

Contiene vistas generales de la aplicación que no pertenecen exclusivamente a un módulo funcional.

### `App.vue`

Es el componente raíz de la aplicación. Define la estructura principal desde la que se renderizan las vistas correspondientes a las rutas mediante Vue Router.

### `main.ts`

Es el punto de entrada de la aplicación. Se encarga de crear la instancia de Vue e incorporar los complementos y configuraciones globales necesarios, como Pinia y Vue Router.

También coordina la inicialización de la aplicación y la recuperación de la sesión antes de montar la interfaz.

## 4. Organización interna y separación de responsabilidades

Para mantener una separación clara de responsabilidades, se establecen los siguientes criterios:

- **Views:** representan las páginas de la aplicación y coordinan los componentes necesarios para cada vista.
- **Layouts:** definen estructuras visuales compartidas y coordinan los componentes generales de la interfaz.
- **Components:** encapsulan elementos de interfaz reutilizables. Reciben información mediante propiedades (`props`) y comunican acciones mediante eventos (`emits`).
- **Composables:** encapsulan lógica reactiva reutilizable mediante Composition API.
- **Services:** centralizan las operaciones de comunicación con el backend.
- **Stores:** administran el estado compartido mediante Pinia.
- **Types:** definen los contratos de datos y las estructuras utilizadas en TypeScript.

Se evitará concentrar la lógica de comunicación HTTP directamente en los componentes de interfaz y utilizar Pinia para información que solamente necesita un componente o una funcionalidad local.

Los componentes compartidos deben mantener responsabilidades específicas, evitando incorporar lógica de negocio que corresponda a los módulos o almacenes de estado.

## 5. Flujo general de comunicación

La comunicación entre las diferentes capas sigue, de forma general, este flujo:

```text
View / Layout
     │
     ▼
Composable (cuando aplica)
     │
     ▼
Service
     │
     ▼
API Laravel
     │
     ▼
Service
     │
     ▼
Composable / Store
     │
     ▼
View / Component
```

Este flujo representa una organización habitual de las operaciones, no una dependencia obligatoria entre todos los elementos. Una vista o un layout también pueden utilizar directamente un servicio o un almacén cuando no se necesita un composable.

En cuanto a la comunicación entre componentes, se establece el siguiente criterio:

- **Props:** permiten que un componente padre proporcione información a un componente hijo.
- **Emits:** permiten que un componente hijo notifique acciones o eventos a su componente padre.

Por ejemplo, `AdminLayout` proporciona al `AdminSidebar` la información necesaria para determinar si el usuario tiene el rol de dueño. Asimismo, `AdminHeader` emite el evento `logout`, que es gestionado por `AdminLayout`, donde se ejecuta el cierre de sesión y la navegación hacia la pantalla de inicio de sesión.

## 6. Principios de organización

La evolución de la arquitectura seguirá estos principios:

- **Modularidad:** cada funcionalidad debe mantener agrupados sus elementos relacionados.
- **Reutilización:** los componentes y la lógica compartida deben evitar duplicaciones.
- **Separación de responsabilidades:** cada elemento debe tener una función claramente definida.
- **Tipado:** se utilizarán interfaces y tipos de TypeScript para definir las estructuras de datos.
- **Mantenibilidad:** se evitarán dependencias innecesarias y estructuras excesivamente complejas.
- **Escalabilidad:** los nuevos módulos se incorporarán sin afectar innecesariamente a los existentes.

La estructura podrá evolucionar conforme crezca la aplicación, manteniendo estos principios como referencia.

## 7. Organización de las pruebas E2E

GymFlow utiliza Playwright para implementar pruebas automatizadas de extremo a extremo (*End-to-End Testing*), verificando el comportamiento de la aplicación mediante la interacción con un navegador.

Las pruebas se encuentran fuera del directorio `src/`, ya que no forman parte del código funcional de la aplicación.

Su estructura se organiza por funcionalidades:

| Directorio o archivo | Responsabilidad |
|---|---|
| `tests/e2e/auth/` | Contiene las pruebas relacionadas con la autenticación, incluyendo el inicio de sesión, sus validaciones y el cambio de contraseña. |
| `tests/e2e/session/` | Contiene las pruebas relacionadas con la gestión y recuperación de la sesión del usuario. |
| `tests/e2e/admin-users/` | Contiene las pruebas relacionadas con el registro y la consulta de usuarios administrativos, incluyendo sus validaciones, búsqueda, paginación y restricciones de acceso según el rol. |
| `tests/e2e/auth.setup.ts` | Prepara los estados de autenticación que utilizan las pruebas que requieren una sesión iniciada. |

Los archivos de prueba utilizan la extensión `.spec.ts` y agrupan los escenarios correspondientes a cada funcionalidad.

### Configuración de Playwright

El archivo `playwright.config.ts`, ubicado en la raíz del proyecto, centraliza la configuración de las pruebas E2E, incluyendo:

- Directorio donde se encuentran las pruebas.
- Navegador utilizado para la ejecución.
- URL base de la aplicación.
- Configuración del servidor de desarrollo.
- Proyectos y dependencias de ejecución.
- Generación de informes de resultados.

La configuración utiliza proyectos independientes para preparar las sesiones de autenticación y ejecutar posteriormente las pruebas en Chromium. El proyecto de pruebas depende de la finalización del proceso de preparación.

### Preparación de sesiones

El archivo `auth.setup.ts` realiza el inicio de sesión con las credenciales de prueba y genera estados de autenticación mediante `storageState`.

Estos estados se almacenan en archivos JSON dentro de `playwright/.auth/` y permiten que las pruebas que requieren autenticación comiencen con una sesión previamente establecida, evitando repetir el proceso de inicio de sesión.

Se utilizan estados independientes en los escenarios que invalidan sesiones durante su ejecución, como las pruebas de cierre de sesión.

Los archivos generados dentro de `playwright/.auth/` no forman parte del control de versiones, ya que contienen información sensible de autenticación.

Las variables de entorno utilizadas durante las pruebas se mantienen separadas de las variables de desarrollo, evitando mezclar las configuraciones de ambos entornos.

Esta organización permite mantener las pruebas independientes del código funcional, facilitando su ejecución, mantenimiento y ampliación conforme se incorporen nuevas funcionalidades.