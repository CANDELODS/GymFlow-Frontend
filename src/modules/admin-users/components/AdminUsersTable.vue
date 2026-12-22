<template>
  <section class="admin-users-table">
    <!-- Tabla de usuarios administrativos -->
    <div class="admin-users-table__container">
      <table class="admin-users-table__table">
        <thead>
          <tr>
            <th scope="col">Usuario</th>
            <th scope="col">Rol</th>
            <th scope="col">Estado</th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>

        <tbody>
          <!-- Indicador de carga -->
          <tr v-if="isLoading">
            <td colspan="4" class="admin-users-table__message">
              Cargando usuarios administrativos...
            </td>
          </tr>

          <!-- Estado sin resultados -->
          <tr v-else-if="users.length === 0">
            <td colspan="4" class="admin-users-table__message">
              No se encontraron usuarios administrativos.
            </td>
          </tr>

          <!-- Registros -->
          <tr
            v-for="user in users"
            v-else
            :key="user.id_usuario"
            :class="{
              'admin-users-table__row--inactive': !user.activo,
            }"
          >
            <td>
              <span class="admin-users-table__username">
                {{ user.usuario }}
              </span>
            </td>

            <td>
              <span
                class="admin-users-table__badge"
                :class="{
                  'admin-users-table__badge--owner': user.rol === 'dueno',
                  'admin-users-table__badge--employee': user.rol === 'empleado',
                }"
              >
                {{ user.rol === "dueno" ? "Dueño" : "Empleado" }}
              </span>
            </td>

            <td>
              <span
                class="admin-users-table__badge"
                :class="
                  user.activo
                    ? 'admin-users-table__badge--active'
                    : 'admin-users-table__badge--inactive'
                "
              >
                {{ user.activo ? "Activo" : "Inactivo" }}
              </span>
            </td>

            <td>
              <div class="admin-users-table__actions">
                <button
                  class="admin-users-table__edit"
                  type="button"
                  disabled
                  title="Disponible en RF6"
                >
                  Editar
                </button>

                <button
                  class="admin-users-table__toggle"
                  type="button"
                  role="switch"
                  :aria-checked="user.activo"
                  :aria-label="`${
                    user.activo ? 'Deshabilitar' : 'Habilitar'
                  } usuario ${user.usuario}`"
                  disabled
                  title="Disponible en RF6"
                >
                  <span
                    class="admin-users-table__toggle-indicator"
                    :class="{
                      'admin-users-table__toggle-indicator--active':
                        user.activo,
                    }"
                  ></span>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Información y controles de paginación -->
    <footer
      v-if="!isLoading && total > 0"
      class="admin-users-table__pagination"
    >
      <p class="admin-users-table__pagination-info">
        Mostrando {{ from }}-{{ to }} de {{ total }} usuarios
      </p>

      <div class="admin-users-table__pagination-controls">
        <button
          class="admin-users-table__page-button"
          type="button"
          :disabled="currentPage <= 1"
          aria-label="Página anterior"
          @click="changePage(currentPage - 1)"
        >
          Anterior
        </button>

        <span class="admin-users-table__page-current">
          {{ currentPage }} / {{ lastPage }}
        </span>

        <button
          class="admin-users-table__page-button"
          type="button"
          :disabled="currentPage >= lastPage"
          aria-label="Página siguiente"
          @click="changePage(currentPage + 1)"
        >
          Siguiente
        </button>
      </div>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from "vue";

import type { AdminUser } from "@/modules/admin-users/types/adminUser";

// Propiedades recibidas desde el componente padre.
const props = defineProps<{
  users: AdminUser[];
  isLoading: boolean;
  currentPage: number;
  lastPage: number;
  total: number;
  from: number | null;
  to: number | null;
}>();

// Eventos que se comunicarán al componente padre.
const emit = defineEmits<{
  "page-change": [page: number];
}>();

// Solicita al componente padre cambiar de página.
function changePage(page: number): void {
  if (page < 1 || page > props.lastPage || page === props.currentPage) {
    return;
  }

  emit("page-change", page);
}
</script>
