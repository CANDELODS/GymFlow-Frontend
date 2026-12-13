---
# https://vitepress.dev/reference/default-theme-home-page
layout: home

hero:
  name: "GymFlow Frontend"
  text: "Documentación técnica"
  tagline: "Interfaz web para la gestión administrativa de gimnasios."
  actions:
    - theme: brand
      text: Introducción
      link: /guide/introduction
    - theme: alt
      text: Instalación y configuración
      link: /guide/installation

features:
  - title: Arquitectura modular
    details: Organización del frontend por funcionalidades, separando componentes, composables, servicios, vistas y lógica de estado.

  - title: Autenticación y acceso
    details: Gestión de sesiones, autenticación mediante Laravel Sanctum y control de navegación según el rol del usuario administrativo.

  - title: Desarrollo con Vue y TypeScript
    details: Construcción de interfaces mediante Vue 3, Composition API y TypeScript, manteniendo una estructura tipada y mantenible.

  - title: Comunicación con el Backend
    details: Integración con la API REST de GymFlow mediante Axios, delegando las reglas de negocio y la persistencia al Backend.

  - title: Diseño adaptable
    details: Organización de estilos con Sass/SCSS y metodología Mobile First para adaptar la interfaz a diferentes dispositivos.

  - title: Convenciones de desarrollo
    details: Criterios de organización, nomenclatura, formato y control de versiones para mantener la consistencia del proyecto.
---

