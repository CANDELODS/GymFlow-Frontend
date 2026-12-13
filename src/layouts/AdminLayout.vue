<template>
  <div class="admin-layout">
    <aside class="admin-layout__sidebar">
      <div class="admin-layout__brand">
        <h1>GymFlow</h1>
        <span>Panel administrativo</span>
      </div>

      <nav class="admin-layout__navigation">
        <p class="admin-layout__section-title">MENÚ PRINCIPAL</p>

        <RouterLink :to="{ name: 'admin' }" class="admin-layout__link">
          Panel principal
        </RouterLink>

        <template v-if="isDueno">
          <p class="admin-layout__section-title">ADMINISTRACIÓN</p>

          <span class="admin-layout__link admin-layout__link--disabled">
            Usuarios administrativos
          </span>
        </template>
      </nav>
    </aside>

    <div class="admin-layout__content">
      <header class="admin-layout__header">
        <div>
          <span class="admin-layout__header-label">Sesión iniciada</span>
          <strong>{{ authStore.user?.usuario }}</strong>
        </div>

        <span class="admin-layout__role">
          {{ roleLabel }}
        </span>

        <button
          type="button"
          @click="handleLogout"
          :disabled="authStore.isLoading"
        >
          {{ authStore.isLoading ? "Cerrando sesión..." : "Cerrar sesión" }}
        </button>
      </header>

      <main class="admin-layout__main">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useAuthStore } from "@/stores/auth";
import { useRouter } from "vue-router";

const authStore = useAuthStore();

const router = useRouter();

async function handleLogout(): Promise<void> {
  try {
    await authStore.logout();
    await router.push({ name: "login" });
  } catch (error) {
    console.error("Error al cerrar sesión:", error);
  }
}

const isDueno = computed(() => authStore.user?.rol === "dueno");

const roleLabel = computed(() => {
  return isDueno.value ? "Dueño" : "Empleado";
});
</script>

<style lang="scss" scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;

  &__sidebar {
    width: 250px;
    flex-shrink: 0;
    padding: 24px 16px;
    background-color: #1f2937;
    color: #ffffff;
  }

  &__brand {
    margin-bottom: 40px;

    h1 {
      margin: 0 0 6px;
      font-size: 24px;
    }

    span {
      color: #9ca3af;
      font-size: 13px;
    }
  }

  &__navigation {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  &__section-title {
    margin: 16px 0 4px;
    color: #9ca3af;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 1px;
  }

  &__link {
    display: block;
    padding: 11px 12px;
    border-radius: 6px;
    color: #e5e7eb;
    text-decoration: none;
    font-size: 14px;

    &.router-link-active {
      background-color: #374151;
      color: #ffffff;
    }

    &--disabled {
      color: #9ca3af;
      cursor: default;
    }
  }

  &__content {
    display: flex;
    flex: 1;
    min-width: 0;
    flex-direction: column;
    background-color: #f3f4f6;
  }

  &__header {
    display: flex;
    min-height: 76px;
    align-items: center;
    justify-content: flex-end;
    gap: 20px;
    padding: 16px 32px;
    background-color: #ffffff;
    border-bottom: 1px solid #e5e7eb;

    div {
      display: flex;
      flex-direction: column;
      gap: 4px;
      text-align: right;
    }
  }

  &__header-label {
    color: #6b7280;
    font-size: 12px;
  }

  &__role {
    padding: 6px 12px;
    border-radius: 20px;
    background-color: #dbeafe;
    color: #1d4ed8;
    font-size: 12px;
    font-weight: 600;
  }

  &__main {
    flex: 1;
    padding: 32px;
  }
}
</style>
