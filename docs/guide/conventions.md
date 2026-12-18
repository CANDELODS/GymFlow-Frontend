# Convenciones de desarrollo

Este documento establece las convenciones de desarrollo utilizadas en GymFlow Frontend. Su objetivo es mantener un código consistente, legible y fácil de mantener durante la implementación de las funcionalidades del sistema.

## 1. Convenciones de nombres

Se utilizarán las siguientes convenciones para nombrar archivos, directorios, variables y elementos del proyecto:

| Elemento | Convención | Ejemplo |
|---|---|---|
| Directorios | kebab-case | `auth/`, `membership-types/` |
| Componentes Vue | PascalCase | `LoginForm.vue` |
| Vistas Vue | PascalCase con sufijo `View` | `LoginView.vue` |
| Composables | camelCase con prefijo `use` | `useLoginValidation.ts` |
| Servicios | camelCase descriptivo | `authService.ts` |
| Stores | camelCase descriptivo | `auth.ts` |
| Interfaces y tipos | PascalCase | `AuthenticatedUser`, `LoginCredentials` |
| Variables y funciones | camelCase | `currentUser`, `loginUser` |
| Constantes | UPPER_SNAKE_CASE | `API_TIMEOUT` |
| Archivos SCSS parciales | kebab-case con guion bajo inicial | `_variables.scss` |
| Variables y mixins SCSS | kebab-case | `$color-primary`, `media-tablet` |
| Clases CSS | BEM | `.login-form__input` |

Los nombres deben ser descriptivos y representar claramente la responsabilidad del elemento.

## 2. Componentes Vue

Los componentes se desarrollarán mediante Single File Components (`.vue`), organizando su contenido en las siguientes secciones y manteniendo este orden:

```vue
<template>
  <!-- Estructura del componente. -->
</template>

<script setup lang="ts">
// Imports, props, emits y lógica del componente.
</script>

<style lang="scss" scoped>
// Estilos propios del componente, cuando corresponda.
</style>
```

Se utilizará Composition API mediante la sintaxis `<script setup>`, evitando el uso de Options API para los nuevos componentes.

Los componentes deberán tener responsabilidades específicas y podrán comunicarse mediante:

- **Props:** para recibir información desde el componente padre.
- **Emits:** para comunicar eventos hacia el componente padre.
- **Slots:** para permitir la composición y personalización del contenido.
- **Template refs:** cuando sea necesario acceder directamente a una instancia o elemento del componente.

Se priorizará la organización de los estilos en archivos SCSS externos. Los bloques `<style>` se utilizarán únicamente cuando la implementación lo justifique.

## 3. Composition API

La lógica de los componentes se implementará utilizando las herramientas de Composition API según su propósito:

| Herramienta | Propósito |
|---|---|
| `ref()` | Crear referencias reactivas. |
| `reactive()` | Crear objetos reactivos. |
| `computed()` | Obtener valores derivados de otras propiedades reactivas. |
| `watch()` | Observar cambios y ejecutar efectos secundarios. |
| `watchEffect()` | Ejecutar y rastrear automáticamente dependencias reactivas. |
| `onMounted()` | Ejecutar lógica cuando el componente se monta. |
| `onUnmounted()` | Ejecutar tareas de limpieza al desmontar el componente. |

Se utilizarán composables para encapsular lógica reactiva que necesite reutilizarse entre componentes.

No se exportarán indiscriminadamente variables reactivas de los componentes. La información compartida deberá gestionarse mediante composables o stores, según su alcance y responsabilidad.

## 4. TypeScript

Se utilizará TypeScript para definir las estructuras de datos y proporcionar seguridad de tipos durante el desarrollo.

Se establecen las siguientes convenciones:

- Definir interfaces para representar entidades y estructuras de datos.
- Utilizar `type` cuando se necesiten uniones, intersecciones o alias de tipos.
- Evitar el uso de `any`, priorizando tipos explícitos y seguros.
- Definir los tipos de las propiedades (`props`), eventos (`emits`) y respuestas de los servicios.
- Mantener los tipos específicos de cada funcionalidad dentro de su módulo y los tipos compartidos en `src/types/`.

Las estructuras utilizadas en el frontend deberán corresponder con los contratos de datos establecidos por el backend.

## 5. Servicios y comunicación con el backend

Las solicitudes HTTP se realizarán mediante Axios.

Se utilizará una instancia centralizada de Axios, definida en `src/services/api.ts`, para mantener una configuración común de comunicación con Laravel.

Los servicios específicos de cada módulo serán responsables de ejecutar las solicitudes relacionadas con su funcionalidad.

No se realizarán solicitudes HTTP directamente desde los componentes de presentación. Las operaciones deberán centralizarse en los servicios correspondientes y ser utilizadas desde las vistas, composables o stores según la responsabilidad de cada operación.

## 6. Gestión del estado

Pinia se utilizará para administrar el estado global que necesite compartirse entre diferentes componentes o funcionalidades.

Se evitará almacenar en Pinia información que pueda mantenerse localmente dentro de un componente o composable.

Cada store deberá tener una responsabilidad claramente definida y mantener separada la lógica correspondiente a su funcionalidad.

Los nombres de los stores deberán representar claramente la información o funcionalidad que administran.

## 7. Estilos y hojas de estilo

Los estilos se desarrollarán utilizando Sass/SCSS.

### 7.1. Metodología BEM

Se utilizará BEM (*Block Element Modifier*) como metodología para nombrar las clases CSS.

Ejemplo:

```scss
.login-form {
  &__input {
    // Estilos del elemento.
  }

  &__button {
    // Estilos del elemento.
  }

  &--disabled {
    // Modificador del bloque.
  }
}
```

Los nombres de las clases deberán representar claramente el componente o elemento al que pertenecen, evitando nombres genéricos que puedan generar conflictos.

### 7.2. Organización de archivos SCSS

Los estilos se organizarán de manera modular dentro de `src/scss/`, separando las responsabilidades en las siguientes carpetas:

| Directorio | Responsabilidad |
|---|---|
| `base/` | Variables, mixins, estilos globales y tipografía. |
| `ui/` | Estilos de componentes reutilizables de la interfaz. |
| `paginas/` | Estilos particulares de las vistas o páginas del sistema. |

Se utilizará `app.scss` como punto de entrada principal de los estilos de la aplicación.

Los archivos parciales de Sass utilizarán un guion bajo inicial y nombres en kebab-case. Por ejemplo: `_variables.scss`, `_mixins.scss` y `_globales.scss`.

### 7.3. Variables y mixins SCSS

Las variables y mixins deberán utilizar nombres descriptivos en kebab-case.

Ejemplos:

```scss
$color-primary: #2E73C9;
$font-family-primary: 'Inter', sans-serif;

@mixin flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}
```

Las variables se utilizarán para centralizar valores reutilizables, como colores, tipografías, tamaños, espaciados, breakpoints y sombras.

Los mixins permitirán reutilizar bloques de declaraciones SCSS, evitando duplicación de código.

### 7.4. Modularización y dependencias

Se utilizarán las directivas `@use` y `@forward` para organizar y compartir los recursos SCSS.

- **`@use`:** permite utilizar variables, mixins y funciones de otros archivos SCSS mediante un espacio de nombres.
- **`@forward`:** permite exponer los recursos de otros archivos parciales a través de un archivo de índice.

Se evitará el uso de `@import`, debido a que se encuentra obsoleto en Sass.

Los archivos `_index.scss` se utilizarán cuando sea necesario centralizar y exponer los recursos de una carpeta.

### 7.5. Estilos globales y estilos de componentes

Los estilos globales se definirán dentro de `src/scss/base/` y se incorporarán mediante el punto de entrada `app.scss`.

Los estilos de componentes reutilizables se organizarán dentro de `src/scss/ui/`, mientras que los estilos particulares de las vistas se ubicarán en `src/scss/paginas/`.

Los estilos específicos de un componente Vue podrán utilizar el atributo `scoped` para limitar su alcance cuando corresponda.

La normalización de estilos se realizará mediante la dependencia `normalize.css`, incorporada al proyecto.

### 7.6. Diseño responsive

Se utilizará la metodología **Mobile First** para desarrollar las interfaces.

Los estilos iniciales deberán priorizar dispositivos móviles y se ampliarán progresivamente mediante media queries para tabletas y pantallas de escritorio.

Los breakpoints se centralizarán en las variables SCSS para mantener consistencia en toda la aplicación.

## 8. Formato y calidad del código

ESLint y Prettier se utilizarán para mantener la consistencia y calidad del código.

Se establecen las siguientes reglas:

- Utilizar una indentación consistente.
- Mantener una separación adecuada entre bloques de código.
- Utilizar comillas dobles en JavaScript y TypeScript, de acuerdo con la configuración actual del proyecto.
- Evitar código duplicado y variables innecesarias.
- Corregir los errores identificados por ESLint antes de integrar cambios.
- Mantener los archivos SCSS organizados y con una nomenclatura consistente.

Los archivos deberán mantener el formato establecido por Prettier y las reglas configuradas en ESLint.

## 9. Control de versiones

Se utilizará Git para el control de versiones y GitHub para alojar el repositorio.

Los mensajes de commit se redactarán en inglés y seguirán una convención basada en Conventional Commits:

| Tipo | Uso |
|---|---|
| `feat` | Incorporación de funcionalidades. |
| `fix` | Corrección de errores. |
| `refactor` | Reestructuración del código sin cambiar su comportamiento. |
| `docs` | Cambios en la documentación. |
| `test` | Incorporación o modificación de pruebas. |
| `chore` | Tareas de configuración y mantenimiento. |

Ejemplos:

```bash
git commit -m "feat: implement login functionality"
git commit -m "fix: handle authentication errors"
git commit -m "docs: update frontend architecture"
```

## 10. Principios generales

Durante el desarrollo se tendrán en cuenta los siguientes principios:

- Mantener una separación clara de responsabilidades.
- Priorizar la reutilización sin generar abstracciones innecesarias.
- Evitar dependencias que no aporten valor al proyecto.
- Mantener el tipado y la consistencia del código.
- Respetar los contratos de comunicación definidos por el backend.
- Implementar y validar las funcionalidades antes de integrarlas a la rama principal.
- Mantener la documentación actualizada cuando se produzcan cambios relevantes en la arquitectura o configuración del proyecto.

## 11. Pruebas E2E con Playwright

Las pruebas automatizadas de extremo a extremo (*End-to-End Testing*) se implementarán mediante Playwright Test y TypeScript.

Su objetivo es verificar el comportamiento de la aplicación desde la perspectiva del usuario, comprobando la interacción entre la interfaz, la navegación y los servicios del backend.

### 11.1. Organización de las pruebas

Las pruebas se ubicarán dentro de `tests/e2e/`, organizadas por funcionalidad.

Cada funcionalidad tendrá su propio directorio y los archivos de prueba utilizarán la extensión `.spec.ts`.

La estructura actual es la siguiente:

```text
tests/
└── e2e/
    ├── auth/
    │   ├── auth.setup.ts
    │   ├── change-password.spec.ts
    │   └── login.spec.ts
    └── session/
        └── session.spec.ts
```

El archivo `auth.setup.ts` se encarga de preparar los estados de autenticación que utilizan las pruebas que requieren una sesión iniciada.

Se mantendrá esta organización a medida que se incorporen nuevas funcionalidades y escenarios de prueba.

### 11.2. Nomenclatura y organización de escenarios

Los escenarios deberán identificarse mediante un código único y un nombre descriptivo que permita reconocer fácilmente su propósito.

Se utilizarán los siguientes prefijos para identificar los escenarios según su funcionalidad:

| Prefijo | Funcionalidad |
|---|---|
| `AUTH` | Autenticación e inicio de sesión. |
| `SES` | Gestión y recuperación de sesión. |
| `CP` | Cambio de contraseña. |

Se utilizará `test.describe()` para agrupar los escenarios relacionados con una misma funcionalidad y `test()` para definir cada caso de prueba.

Ejemplo:

```typescript
test.describe("Gestión de sesión", () => {
  test("SES-01 - La aplicación recupera la sesión al recargar la página", async ({
    page,
  }) => {
    // Implementación del escenario.
  });
});
```

Los códigos de los escenarios deberán mantener una identificación consistente dentro de cada funcionalidad.

### 11.3. Estructura y legibilidad

Las pruebas deberán mantener una estructura clara y comprensible.

Se establecen los siguientes criterios:

- Utilizar nombres descriptivos para los grupos y escenarios.
- Incorporar comentarios cuando ayuden a explicar el propósito de las operaciones o las validaciones.
- Utilizar `async/await` para gestionar las operaciones asíncronas.
- Utilizar `expect()` para verificar los resultados esperados.
- Evitar la duplicación de procedimientos mediante funciones auxiliares cuando sea conveniente.
- Mantener cada escenario independiente, evitando que dependa del resultado de otra prueba.

### 11.4. Localización de elementos y validaciones

Se priorizarán los localizadores semánticos de Playwright, como:

- `getByRole()`
- `getByLabel()`
- `getByText()`

Estos localizadores permiten identificar elementos mediante su función, etiqueta o contenido, favoreciendo pruebas más cercanas a la interacción real del usuario.

Las verificaciones se realizarán mediante las aserciones de Playwright, utilizando `expect()` y sus métodos correspondientes, como `toBeVisible()`, `toBeEnabled()` y `toHaveURL()`.

Se evitará depender de selectores CSS o identificadores internos cuando exista una alternativa semántica adecuada.

### 11.5. Preparación y reutilización de sesiones

El archivo tests/e2e/auth/auth.setup.ts prepara los estados de autenticación que utilizan las pruebas que requieren una sesión iniciada, mediante el mecanismo storageState de Playwright.

El archivo de preparación realiza el inicio de sesión con las credenciales de prueba y almacena el estado de autenticación para que pueda reutilizarse en los contextos de las pruebas correspondientes.

Se podrán utilizar estados de autenticación independientes cuando diferentes escenarios necesiten operar sobre sesiones que puedan invalidarse entre sí, como sucede con las pruebas de cierre de sesión.

Cada prueba conservará su propio contexto de navegador. La reutilización de un archivo `storageState` no implica compartir el contexto entre pruebas, aunque sí permite partir de las mismas cookies de sesión.

Los estados de autenticación se almacenarán en `playwright/.auth/` y no deberán incorporarse al control de versiones, ya que contienen información sensible de sesión.

### 11.6. Variables de entorno

Las pruebas utilizarán variables de entorno para configurar las direcciones de acceso y las credenciales de las cuentas de prueba.

Estas variables se definirán en `.env.test.local`, tomando como referencia la plantilla `.env.example.test`.

No se incluirán credenciales directamente en los archivos de prueba ni se publicará información sensible en el repositorio.

### 11.7. Configuración y ejecución

El archivo `playwright.config.ts` centralizará las opciones de configuración de Playwright, incluyendo los proyectos de ejecución, el navegador, la URL base, el servidor de desarrollo y la generación de informes.

La configuración separa la preparación de las sesiones de autenticación de la ejecución de las pruebas en Chromium, estableciendo una dependencia entre ambos proyectos.

La ejecución de las pruebas deberá realizarse mediante los comandos definidos en `package.json`, evitando configuraciones manuales innecesarias.

### 11.8. Independencia y mantenimiento

Cada prueba deberá preparar las condiciones necesarias para ejecutar su escenario de forma independiente.

Se utilizarán las funciones auxiliares y los mecanismos de configuración de Playwright para evitar duplicaciones y facilitar el mantenimiento.

Cuando se incorporen nuevas funcionalidades o cambie el comportamiento de la aplicación, deberán revisarse y actualizarse los escenarios E2E relacionados.

Los cambios en las pruebas deberán conservar la correspondencia entre el comportamiento esperado y los requerimientos funcionales del sistema.