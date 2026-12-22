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

    <!-- Buscador -->
    <div class="admin-users-page__search">
      <label for="admin-user-search">Buscar usuario</label>

      <input
        id="admin-user-search"
        v-model="searchQuery"
        type="search"
        placeholder="Escribe un nombre de usuario..."
        autocomplete="off"
      />
    </div>

    <p v-if="usersError" class="admin-users-page__error" role="alert">
      {{ usersError }}
    </p>

    <!-- Tabla de usuarios administrativos -->
    <AdminUsersTable
      :users="users"
      :is-loading="isUsersLoading"
      :current-page="pagination.current_page"
      :last-page="pagination.last_page"
      :total="pagination.total"
      :from="pagination.from"
      :to="pagination.to"
      @page-change="loadUsers"
    />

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
import { ref, reactive, onMounted, onBeforeUnmount, watch } from "vue";
import { isAxiosError } from "axios";
import { Plus } from "lucide-vue-next";

import AdminUsersTable from "@/modules/admin-users/components/AdminUsersTable.vue";
import AdminUserRegistrationModal from "@/modules/admin-users/components/AdminUserRegistrationModal.vue";

import { adminUserService } from "@/modules/admin-users/services/adminUserService";

import type {
  AdminUser,
  AdminUsersPagination,
  RegisterAdminUserData,
} from "@/modules/admin-users/types/adminUser";

import type { ValidationErrorResponse } from "@/modules/auth/types/auth";

// Estado del modal y registro.
const isModalOpen = ref(false);
const isLoading = ref(false);

// Estado de la consulta.
const users = ref<AdminUser[]>([]);
const isUsersLoading = ref(false);
const usersError = ref("");
const searchQuery = ref("");

// Información de paginación.
const pagination = reactive<AdminUsersPagination>({
  current_page: 1,
  last_page: 1,
  per_page: 5,
  total: 0,
  from: null,
  to: null,
});

// Temporizador para ocultar el mensaje de éxito.
let successTimeout: ReturnType<typeof setTimeout> | null = null;

// Temporizador para controlar la búsqueda.
let searchTimeout: ReturnType<typeof setTimeout> | null = null;

const errorMessage = ref("");
const successMessage = ref("");

// ============================================
// CONSULTA DE USUARIOS
// ============================================

// Obtiene los usuarios administrativos desde el backend.
async function loadUsers(page = 1): Promise<void> {
  usersError.value = "";
  isUsersLoading.value = true;

  try {
    const response = await adminUserService.getAll({
      usuario: searchQuery.value.trim() || undefined,
      page,
    });

    users.value = response.data;

    //Copiamos las propiedades de paginación del backend al objeto reactivo.
    Object.assign(pagination, response.meta);
  } catch (error) {
    if (isAxiosError(error)) {
      usersError.value =
        error.response?.data?.message ??
        "No fue posible consultar los usuarios administrativos.";
    } else {
      usersError.value = "Ocurrió un error inesperado.";
    }
  } finally {
    isUsersLoading.value = false;
  }
}

// Consultamos los usuarios al entrar en la vista.
onMounted(() => {
  loadUsers();
});

// ============================================
// BÚSQUEDA
// ============================================

// Reinicia la paginación cuando cambia el término de búsqueda.
// Esperamos 400 ms para evitar realizar una petición por cada tecla.
watch(searchQuery, () => {
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }

  searchTimeout = setTimeout(() => {
    loadUsers(1);
    searchTimeout = null;
  }, 400);
});

// ============================================
// REGISTRO DE USUARIOS
// ============================================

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

    // Actualizamos la tabla para incluir el nuevo usuario.
    await loadUsers(1);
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
    isLoading.value = false;
  }
}

// ============================================
// NOTIFICACIONES
// ============================================

// Muestra el mensaje de éxito y lo oculta automáticamente.
function showSuccessMessage(message: string): void {
  if (successTimeout) {
    clearTimeout(successTimeout);
  }

  successMessage.value = message;

  successTimeout = setTimeout(() => {
    successMessage.value = "";
    successTimeout = null;
  }, 4000);
}

// ============================================
// LIMPIEZA DE TEMPORIZADORES
// ============================================

onBeforeUnmount(() => {
  if (successTimeout) {
    clearTimeout(successTimeout);
  }

  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }
});
</script>
