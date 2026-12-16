# Instalación y configuración

Esta guía describe el procedimiento para configurar el entorno de desarrollo de GymFlow Frontend, instalar sus dependencias y ejecutar la aplicación, su documentación técnica y las pruebas automatizadas.

## 1. Requisitos previos

Antes de comenzar, es necesario contar con las siguientes herramientas:

- **Node.js:** entorno de ejecución de JavaScript.
- **npm:** gestor de paquetes de Node.js.
- **Git:** sistema de control de versiones.
- **Laravel Herd:** entorno local para ejecutar el backend de GymFlow.

Para verificar que las herramientas están instaladas, ejecuta los siguientes comandos:

```bash
node -v
npm -v
git --version
```

Además, el backend de GymFlow debe estar configurado y disponible localmente para poder utilizar todas las funcionalidades de la aplicación y ejecutar las pruebas E2E.

## 2. Clonar el repositorio

Clona el repositorio desde GitHub:

```bash
git clone https://github.com/CANDELODS/GymFlow-Frontend.git
```

Accede al directorio del proyecto:

```bash
cd GymFlow-Frontend
```

## 3. Instalar dependencias

Instala las dependencias del proyecto mediante npm:

```bash
npm install
```

Este comando instala los paquetes definidos en `package.json` y utiliza `package-lock.json` para reproducir las versiones registradas.

## 4. Configurar variables de entorno

El proyecto utiliza variables de entorno para configurar la comunicación con el backend de Laravel.

En la raíz del proyecto encontrarás el archivo `.env.example`, que contiene las variables necesarias como referencia.

Crea una copia con el nombre `.env.development`:

```powershell
Copy-Item .env.example .env.development
```

Configura la dirección del backend:

```env
VUE_APP_API_URL=http://gymflow.test
```

> La dirección debe coincidir con la URL en la que se encuentra disponible el backend en tu entorno local.

## 5. Ejecutar la aplicación

Para iniciar el servidor de desarrollo del frontend, ejecuta:

```bash
npm run serve
```

El servidor compilará la aplicación y mostrará la dirección local desde la que puedes acceder a ella.

Para detenerlo, utiliza `Ctrl + C` en la terminal.

## 6. Ejecutar la documentación

GymFlow utiliza VitePress para gestionar y consultar su documentación técnica.

Para iniciar el servidor de desarrollo de la documentación:

```bash
npm run docs:dev
```

VitePress mostrará la dirección local desde la que podrás consultar la documentación.

### Generar la documentación

Para generar la versión de producción:

```bash
npm run docs:build
```

### Previsualizar la documentación

Después de generar la compilación, puedes visualizarla localmente mediante:

```bash
npm run docs:preview
```

## 7. Configurar y ejecutar las pruebas E2E

GymFlow utiliza **Playwright** para realizar pruebas automatizadas de extremo a extremo (E2E), verificando el comportamiento de la aplicación desde la perspectiva del usuario.

### Instalar los navegadores

Después de instalar las dependencias del proyecto, instala Chromium mediante:

```bash
npx playwright install chromium
```

### Configurar variables de entorno para las pruebas

Las pruebas utilizan variables de entorno independientes de la configuración de desarrollo.

En la raíz del proyecto encontrarás `.env.example.test`, que contiene las variables necesarias como referencia.

Crea una copia con el nombre `.env.test.local`:

```powershell
Copy-Item .env.example.test .env.test.local
```

Configura las siguientes variables:

```env
E2E_BASE_URL=http://gymflow.test:8080

E2E_OWNER_USERNAME=USUARIO_DEL_DUEÑO
E2E_OWNER_PASSWORD=CONTRASEÑA_DEL_DUEÑO

E2E_EMPLOYEE_USERNAME=USUARIO_DEL_EMPLEADO
E2E_EMPLOYEE_PASSWORD=CONTRASEÑA_DEL_EMPLEADO
```

Reemplaza los valores de ejemplo por las credenciales de las cuentas de prueba disponibles en el entorno local.

### Ejecutar las pruebas

Para ejecutar todas las pruebas E2E:

```bash
npx playwright test
```

Playwright iniciará automáticamente el servidor de desarrollo de Vue CLI si no está disponible. Si ya se encuentra ejecutándose, podrá reutilizarlo según la configuración del proyecto.

El backend de Laravel debe permanecer disponible mediante Herd durante la ejecución de las pruebas.

Para ejecutar una especificación concreta:

```bash
npx playwright test tests/e2e/auth/login.spec.ts
```

Para ejecutar las pruebas mostrando el navegador:

```bash
npx playwright test --headed
```

Para abrir la interfaz interactiva de Playwright:

```bash
npx playwright test --ui
```

### Consultar el informe de resultados

Después de ejecutar las pruebas, puedes consultar el informe HTML mediante:

```bash
npx playwright show-report
```

Este informe permite revisar los resultados, identificar las pruebas aprobadas o fallidas y consultar información sobre los errores.

## 8. Comandos disponibles

Los siguientes comandos están configurados en `package.json`:

| Comando | Descripción |
|---|---|
| `npm run serve` | Inicia el servidor de desarrollo del frontend. |
| `npm run build` | Genera la compilación de producción del frontend. |
| `npm run lint` | Ejecuta ESLint para analizar el código. |
| `npm run docs:dev` | Inicia el servidor de desarrollo de VitePress. |
| `npm run docs:build` | Genera la documentación para producción. |
| `npm run docs:preview` | Previsualiza la documentación generada. |

Los siguientes comandos permiten gestionar las pruebas E2E mediante Playwright:

| Comando | Descripción |
|---|---|
| `npx playwright install chromium` | Instala el navegador Chromium. |
| `npx playwright test` | Ejecuta todas las pruebas E2E. |
| `npx playwright test --headed` | Ejecuta las pruebas mostrando el navegador. |
| `npx playwright test --ui` | Abre la interfaz interactiva de Playwright. |
| `npx playwright show-report` | Muestra el informe HTML de resultados. |

---

Con estos pasos, el entorno local de GymFlow Frontend estará preparado para el desarrollo, la consulta de su documentación técnica y la ejecución de pruebas automatizadas.