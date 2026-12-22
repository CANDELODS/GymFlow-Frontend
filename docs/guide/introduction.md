# Introducción

## 1. Descripción del proyecto

**GymFlow** es una aplicación web diseñada para apoyar la gestión administrativa de un gimnasio. Su propósito es centralizar y organizar la información relacionada con los clientes, los tipos de membresía, las membresías adquiridas y la información de pago asociada.

El sistema está destinado exclusivamente al personal administrativo autorizado del gimnasio. Los clientes no tendrán acceso directo a la plataforma ni dispondrán de cuentas de usuario propias.

Este repositorio contiene el **Frontend de GymFlow**, responsable de proporcionar la interfaz mediante la cual el personal administrativo interactúa con las funcionalidades del sistema y consulta la información gestionada por el Backend.

## 2. Objetivo del Frontend

Desarrollar una interfaz web que permita al personal administrativo utilizar las funcionalidades de GymFlow de manera organizada, clara y eficiente.

El Frontend se comunicará con el Backend para realizar las operaciones correspondientes a cada módulo, presentar la información obtenida y gestionar la interacción con el usuario.

También será responsable de adaptar la interfaz a los diferentes tamaños de pantalla y de controlar la navegación y presentación de funcionalidades según el rol del usuario autenticado.

## 3. Alcance funcional

El Frontend contempla los siguientes módulos funcionales:

- **Autenticación:** inicio y cierre de sesión, y cambio de contraseña.
- **Usuarios administrativos:** registro, consulta, actualización y gestión del estado de las cuentas administrativas.
- **Clientes:** registro, consulta, actualización y gestión del estado de los clientes.
- **Tipos de membresía:** registro, consulta, actualización y gestión del estado de los tipos de membresía.
- **Membresías adquiridas:** registro, actualización y consulta de las membresías contratadas por los clientes, incluyendo su información histórica.
- **Resumen administrativo:** presentación de información general que facilite el seguimiento de la operación del gimnasio.

Las funcionalidades disponibles estarán determinadas por los permisos asociados al rol del usuario administrativo.

## 4. Roles de usuario

La primera versión de GymFlow contempla dos roles administrativos:

| Rol | Responsabilidades |
|---|---|
| Dueño | Puede utilizar las funcionalidades operativas, gestionar las cuentas de los usuarios administrativos y actualizar las membresías adquiridas. |
| Empleado | Puede utilizar las funcionalidades operativas, pero no tiene acceso a la gestión de usuarios administrativos ni a la actualización de membresías adquiridas. |

Ambos roles pueden consultar, registrar, actualizar y gestionar el estado de los tipos de membresía.

Los permisos y restricciones se aplicarán de acuerdo con las reglas definidas por el Backend. El Frontend también adaptará la navegación y las acciones disponibles según el rol del usuario autenticado.

## 5. Exclusiones del sistema

El alcance inicial de GymFlow no contempla:

- Gestión de rutinas de entrenamiento.
- Seguimiento del progreso físico de los clientes.
- Administración de entrenadores.
- Reservas de espacios.
- Control biométrico o mediante dispositivos externos.
- Comunicación directa con los clientes.
- Gestión de inventario.
- Procesos contables.

Tampoco se contempla la integración con plataformas externas de pago. El sistema únicamente registra el valor pagado y el medio de pago utilizado en cada membresía adquirida.

## 6. Tecnologías del Frontend

El proyecto utiliza las siguientes tecnologías y herramientas:

| Tecnología | Uso |
|---|---|
| Vue 3 | Construcción de la interfaz de usuario. |
| TypeScript | Tipado estático y organización del código. |
| Vue CLI 5 | Configuración y ejecución del entorno de desarrollo. |
| Webpack | Empaquetado de la aplicación. |
| Vue Router | Gestión de rutas y navegación. |
| Pinia | Gestión del estado global. |
| Axios | Comunicación HTTP con el Backend. |
| Sass (SCSS) | Organización y escritura de estilos. |
| Normalize.css | Normalización de estilos entre navegadores. |
| Lucide Vue Next | Iconografía de la interfaz. |
| ESLint y Prettier | Análisis estático y formato del código. |
| VitePress | Generación de la documentación técnica. |

## 7. Estado de implementación

El desarrollo del Frontend se realiza de manera progresiva, siguiendo los módulos y requisitos establecidos en la especificación del software.


Actualmente se encuentran implementados los siguientes módulos y funcionalidades:

- **Autenticación:** inicio y cierre de sesión, cambio de contraseña, recuperación de la sesión autenticada y control de acceso a las rutas según el rol del usuario.
- **Usuarios administrativos:** registro y consulta de cuentas administrativas por parte del Dueño. La consulta permite visualizar los usuarios registrados, filtrar por nombre de usuario y navegar entre los resultados mediante paginación. El acceso al módulo está restringido al Dueño. Las cuentas inactivas no pueden iniciar sesión en el sistema.

También se encuentra configurada una estrategia de pruebas automatizadas de extremo a extremo (E2E) mediante Playwright. Estas pruebas verifican los flujos de autenticación, cambio de contraseña, registro y consulta de usuarios administrativos, validaciones de formularios, búsqueda, paginación y restricciones de acceso según el rol del usuario.

La suite de pruebas E2E cuenta actualmente con **50 pruebas aprobadas**, correspondientes a las funcionalidades implementadas hasta el momento.

Los demás módulos funcionales se incorporarán progresivamente, de acuerdo con los requisitos definidos para el sistema.

## 8. Documentación de referencia

La definición funcional y el alcance del sistema se encuentran establecidos en el documento **Especificación de requisitos de software – GymFlow (IEEE 830, revisión 1.0, septiembre de 2026)**.

Este documento constituye la referencia para identificar las funcionalidades que deben implementarse y validar el comportamiento esperado del sistema.