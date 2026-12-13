# Instalación y configuración

Esta guía describe el procedimiento para configurar el entorno de desarrollo de GymFlow Frontend, instalar sus dependencias y ejecutar tanto la aplicación como su documentación técnica.

## 1. Requisitos previos

Antes de comenzar, es necesario contar con las siguientes herramientas:

- **Node.js:** entorno de ejecución de JavaScript.
- **npm:** gestor de paquetes de Node.js.
- **Git:** sistema de control de versiones.

Para verificar que las herramientas están instaladas, ejecuta los siguientes comandos:

```bash
node -v
npm -v
git --version
```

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

## 7. Comandos disponibles

Los siguientes comandos están configurados en `package.json`:

| Comando | Descripción |
|---|---|
| `npm run serve` | Inicia el servidor de desarrollo del frontend. |
| `npm run build` | Genera la compilación de producción del frontend. |
| `npm run lint` | Ejecuta ESLint para analizar el código. |
| `npm run docs:dev` | Inicia el servidor de desarrollo de VitePress. |
| `npm run docs:build` | Genera la documentación para producción. |
| `npm run docs:preview` | Previsualiza la documentación generada. |

---

Con estos pasos, el entorno local de GymFlow Frontend estará preparado para comenzar el desarrollo.