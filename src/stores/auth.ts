import { computed, ref } from "vue";
import { defineStore } from "pinia";
import { isAxiosError } from "axios";

import authService from "@/modules/auth/services/authService";

import type {
  AuthenticatedUser,
  LoginCredentials,
} from "@/modules/auth/types/auth";

export const useAuthStore = defineStore("auth", () => {
  // State
  const user = ref<AuthenticatedUser | null>(null); // user puede contener el objeto tipado o null.
  const isLoading = ref(false); // La usamos para indicar si hay una operación de autenticación en curso.
  const isInitialized = ref(false); // La usamos para indicar si ya comprobamos la sesión inicial.

  // Getters
  const isAuthenticated = computed(() => user.value !== null); // Si user contiene info...

  // Actions
  async function login(credentials: LoginCredentials): Promise<void> {
    isLoading.value = true;

    try {
      // Solicitamos el inicio de sesión.
      await authService.login(credentials);
      // Si es exitoso, consultamos los datos del usuario y los guardamos en el estado global (user)
      user.value = await authService.getAuthenticatedUser();
    } finally {
      isLoading.value = false;
    }
  }

  async function logout(): Promise<void> {
    isLoading.value = true;

    try {
      // Solicitamos el cierre de sesión.
      await authService.logout();
      // Eliminamos el usuario del estado de Pinia.
      user.value = null;
    } finally {
      isLoading.value = false;
    }
  }

  async function restoreSession(): Promise<void> {
    isLoading.value = true;

    try {
      // Solicitamos la información del usuario autenticado, si funciona, almacenamos el user.
      user.value = await authService.getAuthenticatedUser();
    } catch (error) {
      // Si Laravel indica que no existe una sesión válida,
      // consideramos que el usuario no está autenticado.
      if (
        isAxiosError(error) &&
        [401, 403].includes(error.response?.status ?? 0)
      ) {
        user.value = null;
        return;
      }

      // Si ocurre otro error, lo propagamos.
      throw error;
    } finally {
      isLoading.value = false;
      isInitialized.value = true;
    }
  }

  return {
    user,
    isLoading,
    isInitialized,
    isAuthenticated,
    login,
    logout,
    restoreSession,
  };
});
