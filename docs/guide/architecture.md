# Arquitectura del frontend

## 1. Enfoque arquitectónico

GymFlow Frontend utiliza una arquitectura modular organizada por funcionalidades (*feature-based architecture*).

Este enfoque permite agrupar los elementos relacionados con cada funcionalidad, facilitando su mantenimiento, reutilización y evolución a medida que se incorporan nuevos requerimientos.

La aplicación también dispone de directorios compartidos para centralizar los elementos que pueden ser utilizados por diferentes módulos.

La organización sigue una separación de responsabilidades entre las vistas, los componentes, la lógica reutilizable, los servicios de comunicación con el backend y la gestión del estado global.

## 2. Estructura del proyecto

La estructura principal del código fuente se organiza de la siguiente manera:

```text
src/
├── assets/
│   └── images/
├── components/
├── layouts/
│   └── AdminLayout.vue
├── modules/
│   └── auth/
│       ├── components/
│       ├── composables/
│       ├── services/
│       ├── types/
│       └── views/
├── router/
├── scss/
│   ├── base/
│   ├── ui/
│   ├── paginas/
│   └── app.scss
├── services/
├── stores/
├── types/
├── App.vue
└── main.ts
```

Los módulos funcionales adicionales se incorporarán progresivamente conforme se desarrollen los requerimientos del sistema.

## 3. Responsabilidad de los directorios

### `assets/`

Contiene los recursos estáticos de la aplicación, como imágenes, iconos y otros archivos utilizados por la interfaz.

Los recursos gráficos se organizan en subdirectorios según su propósito.

### `components/`

Está destinado a almacenar componentes reutilizables a nivel global que pueden ser utilizados por diferentes módulos de la aplicación.

Estos componentes permiten centralizar elementos compartidos de la interfaz y evitar la duplicación de código. Su organización interna se definirá conforme se incorporen nuevos componentes y necesidades de reutilización.

Los componentes específicos de una funcionalidad deben permanecer dentro del módulo correspondiente.

### `layouts/`

Contiene las estructuras visuales generales de la aplicación.

Los layouts permiten definir elementos compartidos entre diferentes vistas, como encabezados, barras laterales y áreas de contenido.

`AdminLayout.vue` establece la estructura principal del área administrativa y permite renderizar las vistas correspondientes mediante `RouterView`.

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

Actualmente, el módulo de autenticación (`auth/`) contiene los elementos necesarios para el inicio y cierre de sesión, así como la recuperación de la sesión autenticada.

### `router/`

Contiene la configuración de Vue Router, incluyendo las rutas de la aplicación, sus nombres, componentes asociados y mecanismos de navegación.

También define las restricciones de navegación mediante metadatos de las rutas y un guard global que permite:

- Restringir el acceso a rutas que requieren autenticación.
- Redirigir a los usuarios autenticados que intentan acceder a vistas exclusivas para invitados.
- Restringir determinadas rutas según el rol del usuario.
- Conservar la ruta solicitada cuando un usuario no autenticado debe iniciar sesión.

Estas restricciones controlan la navegación y presentación de funcionalidades en el frontend. La autorización efectiva de las operaciones corresponde al backend.

### `scss/`

Contiene las hojas de estilo de la aplicación, organizadas mediante Sass/SCSS.

Su estructura separa los estilos según su responsabilidad:

| Directorio o archivo | Responsabilidad |
|---|---|
| `base/` | Variables, mixins, estilos globales y tipografía. |
| `ui/` | Estilos de componentes reutilizables de interfaz. |
| `paginas/` | Estilos particulares de las vistas o páginas del sistema. |
| `app.scss` | Punto de entrada principal de los estilos de la aplicación. |

### `services/`

Contiene servicios compartidos por toda la aplicación.

Aquí se centraliza la configuración de Axios mediante `api.ts`, que establece los parámetros comunes para la comunicación con el backend Laravel.

Esta instancia permite mantener una configuración uniforme para las solicitudes HTTP, incluyendo el manejo de credenciales y los encabezados necesarios para la autenticación basada en cookies.

### `stores/`

Contiene los almacenes globales de estado administrados mediante Pinia.

Actualmente, `auth.ts` administra la información del usuario autenticado y el estado del proceso de autenticación.

Entre sus responsabilidades se encuentran:

- Mantener la información del usuario autenticado.
- Determinar si existe una sesión autenticada.
- Gestionar el estado de carga de las operaciones de autenticación.
- Ejecutar el inicio y cierre de sesión.
- Recuperar la sesión existente al iniciar la aplicación.

Se utilizará Pinia para la información que necesite compartirse entre diferentes componentes o módulos, evitando centralizar innecesariamente todo el estado de la aplicación.

### `types/`

Almacena interfaces y tipos de TypeScript compartidos por diferentes módulos.

Los tipos específicos de una funcionalidad deben permanecer dentro del directorio `types/` de su módulo correspondiente.

### `App.vue`

Es el componente raíz de la aplicación. Define la estructura principal desde la que se renderizan las vistas correspondientes a las rutas mediante `RouterView`.

### `main.ts`

Es el punto de entrada de la aplicación.

Se encarga de crear la instancia de Vue, configurar Pinia y ejecutar el proceso inicial de recuperación de sesión antes de montar la aplicación e incorporar Vue Router.

## 4. Organización interna y separación de responsabilidades

Para mantener una separación clara de responsabilidades, se establecen los siguientes criterios:

- **Views:** representan las páginas de la aplicación y coordinan los componentes necesarios para cada vista.
- **Components:** encapsulan elementos de interfaz reutilizables y reciben información mediante propiedades (`props`). También pueden emitir eventos para comunicar acciones al componente que los utiliza.
- **Composables:** encapsulan lógica reactiva reutilizable mediante Composition API.
- **Services:** centralizan las operaciones de comunicación con el backend.
- **Stores:** administran el estado compartido mediante Pinia.
- **Types:** definen los contratos de datos y las estructuras utilizadas en TypeScript.
- **Layouts:** definen estructuras visuales compartidas entre diferentes vistas.

Se evitará concentrar la lógica de comunicación HTTP directamente en los componentes de presentación y utilizar Pinia para información que solamente necesita un componente o una funcionalidad local.

## 5. Flujo general de comunicación

La comunicación entre las diferentes capas sigue, de forma general, este flujo:

```text
View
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
View
```

Este flujo representa una organización habitual de las operaciones, no una dependencia obligatoria entre todos los elementos. Una vista también puede utilizar directamente un servicio cuando no se necesita un composable.

## 6. Flujo de autenticación

La autenticación utiliza el mecanismo de sesiones de Laravel Sanctum para aplicaciones SPA, mediante cookies y protección CSRF.

El proceso de inicio de sesión sigue este flujo:

```text
LoginView
    │
    ▼
LoginForm
    │
    ▼
Evento submit con las credenciales
    │
    ▼
LoginView
    │
    ▼
Auth Store
    │
    ▼
Auth Service
    │
    ├── Obtener cookie CSRF
    │
    ├── Enviar credenciales a Laravel
    │
    └── Consultar usuario autenticado
             │
             ▼
        API Laravel
             │
             ▼
        Auth Store
             │
             ▼
        Actualizar estado del usuario
             │
             ▼
        Redirigir al área administrativa
```

El servicio de autenticación centraliza las solicitudes relacionadas con este proceso.

Por otra parte, al iniciar la aplicación, `main.ts` ejecuta la recuperación de la sesión mediante el endpoint de usuario autenticado. De esta manera, el estado de autenticación puede restablecerse cuando el usuario recarga la página, sin depender exclusivamente del estado que se encontraba en memoria.

El cierre de sesión se realiza mediante el servicio de autenticación. Una vez completada la operación en el backend, el store actualiza el estado local y la aplicación redirige al usuario a la vista de inicio de sesión.

## 7. Gestión de navegación y permisos

Vue Router administra la navegación de la aplicación mediante la definición de rutas y sus metadatos.

Las rutas pueden establecer restricciones relacionadas con la autenticación y los roles:

- `requiresAuth`: indica que la ruta requiere un usuario autenticado.
- `guestOnly`: identifica rutas destinadas exclusivamente a usuarios no autenticados.
- `roles`: establece los roles autorizados para acceder a una ruta.

El guard global consulta el estado del store de autenticación para aplicar estas restricciones antes de permitir la navegación.

La visibilidad de determinados elementos de la interfaz también puede depender del rol del usuario autenticado.

Estas medidas tienen como finalidad controlar la experiencia de navegación. No sustituyen las políticas de autorización del backend, que es el responsable de validar los permisos en cada operación protegida.

## 8. Principios de organización

La evolución de la arquitectura seguirá estos principios:

- **Modularidad:** cada funcionalidad debe mantener agrupados sus elementos relacionados.
- **Reutilización:** los componentes y la lógica compartida deben evitar duplicaciones.
- **Separación de responsabilidades:** cada elemento debe tener una función claramente definida.
- **Tipado:** se utilizarán interfaces y tipos de TypeScript para definir las estructuras de datos.
- **Mantenibilidad:** se evitarán dependencias innecesarias y estructuras excesivamente complejas.
- **Escalabilidad:** los nuevos módulos se incorporarán sin afectar innecesariamente a los existentes.
- **Seguridad:** las restricciones del frontend complementarán, pero nunca reemplazarán, las validaciones y autorizaciones del backend.

La estructura podrá evolucionar conforme crezca la aplicación, manteniendo estos principios como referencia.