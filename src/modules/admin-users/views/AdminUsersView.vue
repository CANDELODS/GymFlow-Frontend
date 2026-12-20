<template>
  <section class="admin-users-page">
    <!-- Encabezado de la vista -->
    <header class="admin-users-page__header">
      <div>
        <h2 class="admin-users-page__title">Usuarios administrativos</h2>

        <p class="admin-users-page__description">
          Gestiona los usuarios que tienen acceso administrativo a GymFlow.
        </p>
      </div>

      <!-- Botón para abrir el formulario -->
      <button class="button button--primary" type="button" @click="openModal">
        <Plus :size="20" aria-hidden="true" />
        Registrar usuario
      </button>
    </header>

    <!-- Mensaje de registro exitoso -->
    <Transition name="notification">
      <p v-if="successMessage" class="admin-users-page__success" role="status">
        {{ successMessage }}
      </p>
    </Transition>

    <!-- Modal de registro -->
    <AdminUserRegistrationModal
      v-if="isModalOpen"
      :is-loading="isLoading"
      :error-message="errorMessage"
      @close="closeModal"
      @submit="handleRegister"
    />
  </section>
</template>

<script setup lang="ts">
import { ref, onBeforeUnmount } from "vue";
import { isAxiosError } from "axios";
import { Plus } from "lucide-vue-next";

import AdminUserRegistrationModal from "@/modules/admin-users/components/AdminUserRegistrationModal.vue";
import { adminUserService } from "@/modules/admin-users/services/adminUserService";

import type { RegisterAdminUserData } from "@/modules/admin-users/types/adminUser";
import type { ValidationErrorResponse } from "@/modules/auth/types/auth";

// Estado de la vista.
const isModalOpen = ref(false);
const isLoading = ref(false);

// Temporizador para ocultar el mensaje de éxito.
let successTimeout: ReturnType<typeof setTimeout> | null = null;

const errorMessage = ref("");
const successMessage = ref("");

// Abre el modal de registro.
function openModal(): void {
  errorMessage.value = "";
  successMessage.value = "";
  isModalOpen.value = true;
}

// Cierra el modal.
function closeModal(): void {
  if (isLoading.value) {
    return;
  }

  errorMessage.value = "";
  isModalOpen.value = false;
}

// Gestiona el registro del usuario administrativo.
async function handleRegister(userData: RegisterAdminUserData): Promise<void> {
  errorMessage.value = "";
  isLoading.value = true;

  try {
    // Enviamos los datos al backend.
    await adminUserService.register(userData);

    // Cerramos el modal y mostramos el mensaje de éxito.
    isModalOpen.value = false;
    showSuccessMessage("El usuario administrativo se registró correctamente.");
  } catch (error) {
    // Gestionamos los errores devueltos por Laravel.
    if (isAxiosError<ValidationErrorResponse>(error)) {
      const errors = error.response?.data.errors;

      errorMessage.value =
        errors?.usuario?.[0] ??
        errors?.password?.[0] ??
        errors?.password_confirmation?.[0] ??
        errors?.rol?.[0] ??
        errors?.activo?.[0] ??
        error.response?.data.message ??
        "No fue posible registrar el usuario administrativo.";
    } else {
      errorMessage.value = "Ocurrió un error inesperado.";
    }
  } finally {
    // Finalizamos el estado de carga.
    isLoading.value = false;
  }
}

// Muestra el mensaje de éxito y lo oculta automáticamente.
function showSuccessMessage(message: string): void {
  // Cancelamos cualquier temporizador anterior.
  if (successTimeout) {
    clearTimeout(successTimeout);
  }

  successMessage.value = message;

  successTimeout = setTimeout(() => {
    successMessage.value = "";
    successTimeout = null;
  }, 4000);
}

// Limpiamos el temporizador al desmontar el componente.
onBeforeUnmount(() => {
  if (successTimeout) {
    clearTimeout(successTimeout);
  }
});
</script>
