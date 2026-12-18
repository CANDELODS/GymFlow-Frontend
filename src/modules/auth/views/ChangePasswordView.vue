<template>
  <section class="change-password-page">
    <!-- Encabezado de la vista -->
    <header class="change-password-page__header">
      <h2 class="change-password-page__title">Cambiar contraseña</h2>

      <p class="change-password-page__description">
        Actualiza la contraseña de tu cuenta para mantenerla segura.
      </p>
    </header>

    <!-- Formulario de cambio de contraseña -->
    <div class="change-password-page__card">
      <ChangePasswordForm
        :is-loading="isLoading"
        :error-message="errorMessage"
        @submit="handleChangePassword"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, defineEmits } from "vue";
import { isAxiosError } from "axios";
import { useRouter } from "vue-router";

import ChangePasswordForm from "@/modules/auth/components/ChangePasswordForm.vue";
import authService from "@/modules/auth/services/authService";
import { useAuthStore } from "@/stores/auth";

import type {
  ChangePasswordData,
  ValidationErrorResponse,
} from "@/modules/auth/types/auth";

// Acceso a la navegación y al estado de autenticación.
const router = useRouter();
const authStore = useAuthStore();

// Estado de la solicitud.
const isLoading = ref(false);
const errorMessage = ref("");

// Evento para informar a la vista administrativa que la operación terminó.
const emit = defineEmits<{
  success: [];
}>();

// Gestiona el cambio de contraseña.
async function handleChangePassword(
  passwordData: ChangePasswordData
): Promise<void> {
  errorMessage.value = "";
  isLoading.value = true;

  try {
    // Enviamos los datos al backend.
    await authService.changePassword(passwordData);

    // Informamos que la operación fue exitosa.
    emit("success");

    // Invalidamos el estado de autenticación local.
    authStore.user = null;

    // Redirigimos al usuario al login.
    await router.replace({
      name: "login",
      query: { passwordChanged: "true" },
    });
  } catch (error) {
    // Gestionamos los errores de validación devueltos por Laravel.
    if (isAxiosError<ValidationErrorResponse>(error)) {
      const errors = error.response?.data.errors;

      errorMessage.value =
        errors?.contrasena_actual?.[0] ??
        errors?.contrasena_nueva?.[0] ??
        errors?.contrasena_nueva_confirmacion?.[0] ??
        error.response?.data.message ??
        "No fue posible cambiar la contraseña.";
    } else {
      errorMessage.value = "Ocurrió un error inesperado.";
    }
  } finally {
    // Finalizamos el estado de carga independientemente del resultado.
    isLoading.value = false;
  }
}
</script>
