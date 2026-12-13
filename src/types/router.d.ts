import "vue-router";

import type { UserRole } from "@/modules/auth/types/auth";

// Ampliamos la interfaz RouteMeta de Vue Router con 3 valores opcionales.
declare module "vue-router" {
  interface RouteMeta {
    requiresAuth?: boolean; // Indicamos si la ruta requiere autenticación.
    roles?: UserRole[]; // Definimos los roles que pueden acceder.
    guestOnly?: boolean; // Indicamos que la ruta está destinada a usuarios no autenticados.
  }
}

// El archivo será tratado como un módulo de TypeScript.
export {};
