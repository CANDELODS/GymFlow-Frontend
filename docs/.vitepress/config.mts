import { defineConfig } from "vitepress";

export default defineConfig({
  title: "GymFlow Frontend",
  description: "Documentación técnica del frontend de GymFlow",

  themeConfig: {
    nav: [ // Configura la navegación superior.
      { text: "Inicio", link: "/" },
      { text: "Guía", link: "/guide/introduction" },
      { text: "Módulos", link: "/modules/authentication" },
      {
        text: "GitHub",
        link: "https://github.com/CANDELODS/GymFlow-Frontend",
      },
    ],

    // Define los menús laterales según la sección documental.
    sidebar: {
      "/guide/": [
        {
          text: "Guía del proyecto",
          items: [
            { text: "Introducción", link: "/guide/introduction" },
            { text: "Instalación", link: "/guide/installation" },
            { text: "Arquitectura", link: "/guide/architecture" },
            { text: "Convenciones", link: "/guide/conventions" },
            { text: "Pruebas E2E", link: "/guide/testing" },
          ],
        },
      ],

      "/modules/": [
        {
          text: "Módulos funcionales",
          items: [
            { text: "Autenticación", link: "/modules/authentication" },
            { text: "Usuarios administrativos", link: "/modules/admin-users" },
          ],
        },
      ],
    },

    // Agregamos el acceso al repositorio de GitHub.
    socialLinks: [
      {
        icon: "github",
        link: "https://github.com/CANDELODS/GymFlow-Frontend",
      },
    ],
  },
});