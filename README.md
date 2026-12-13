# GymFlow Frontend

Aplicación web de **GymFlow**, un sistema de gestión administrativa para gimnasios. Este repositorio contiene la interfaz de usuario desarrollada con Vue 3 y TypeScript, encargada de comunicarse con el Backend mediante una API REST.

## Tecnologías

| Tecnología | Uso |
|---|---|
| Vue 3 | Construcción de la interfaz de usuario. |
| TypeScript | Tipado estático. |
| Vue CLI 5 | Configuración y ejecución del entorno de desarrollo. |
| Webpack | Empaquetado de la aplicación. |
| Vue Router | Gestión de rutas y navegación. |
| Pinia | Gestión del estado global. |
| Axios | Comunicación HTTP con el Backend. |
| Sass (SCSS) | Organización y escritura de estilos. |
| Normalize.css | Normalización de estilos entre navegadores. |
| Lucide Vue Next | Iconografía de la interfaz. |
| ESLint y Prettier | Análisis y formato del código. |
| VitePress | Documentación técnica del proyecto. |

## Funcionalidades

El desarrollo del frontend contempla los siguientes módulos:

- **Autenticación:** inicio y cierre de sesión, recuperación de sesión y control de acceso según el rol del usuario.
- **Resumen administrativo:** visualización de información general sobre la operación del gimnasio.
- **Clientes:** registro, consulta, actualización y gestión del estado de los clientes.
- **Tipos de membresía:** registro, consulta, actualización y gestión del estado de los tipos de membresía.
- **Membresías adquiridas:** registro, consulta y actualización de las membresías contratadas por los clientes, de acuerdo con los permisos del usuario.
- **Usuarios administrativos:** gestión de las cuentas administrativas, exclusiva del dueño.

Los módulos se implementarán progresivamente de acuerdo con los requisitos establecidos en la especificación del software.

## Requisitos previos

Para ejecutar el proyecto se requiere:

- Node.js.
- npm.
- Git.
- Backend de GymFlow disponible para las operaciones que requieren comunicación con la API.

## Instalación

Clona el repositorio:

```bash
git clone https://github.com/CANDELODS/GymFlow-Frontend.git
```

Accede al directorio:

```bash
cd GymFlow-Frontend
```

Instala las dependencias:

```bash
npm install
```

Crea el archivo de configuración del entorno:

```powershell
Copy-Item .env.example .env.development
```

Configura la URL del Backend en `.env.development`:

```env
VUE_APP_API_URL=http://gymflow.test
```

La dirección debe corresponder con la URL en la que se encuentra disponible el Backend en el entorno local.

## Ejecución

Inicia el servidor de desarrollo:

```bash
npm run serve
```

Para generar la compilación de producción:

```bash
npm run build
```

Para analizar y corregir problemas de estilo del código:

```bash
npm run lint
```

## Documentación técnica

El proyecto dispone de documentación técnica desarrollada con VitePress.

Para ejecutarla localmente:

```bash
npm run docs:dev
```

Para generar su compilación:

```bash
npm run docs:build
```

Para previsualizar la documentación generada:

```bash
npm run docs:preview
```

## Repositorios relacionados

- [GymFlow Backend](https://github.com/CANDELODS/GymFlow-Backend)
- [GymFlow Frontend](https://github.com/CANDELODS/GymFlow-Frontend)

## Especificación del software

El desarrollo de GymFlow toma como referencia el documento **Especificación de requisitos de software – GymFlow (IEEE 830, revisión 1.0, septiembre de 2026)**, que establece el alcance funcional, los requisitos y las reglas de negocio del sistema.
