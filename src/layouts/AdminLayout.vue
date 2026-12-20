<template>
  <div class="admin-layout">
    <!-- Navegación lateral -->
    <AdminSidebar :is-dueno="isDueno" />

    <!-- Contenido principal -->
    <div class="admin-layout__content">
      <!-- Encabezado -->
      <AdminHeader
        :page-title="pageTitle"
        :username="authStore.user?.usuario ?? ''"
        :user-role="authStore.user?.rol ?? 'empleado'"
        @logout="handleLogout"
      />

      <!-- Vista de la ruta actual -->
      <main class="admin-layout__main">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";

import { useAuthStore } from "@/stores/auth";

import AdminSidebar from "@/components/navigation/AdminSidebar.vue";
import AdminHeader from "@/components/navigation/AdminHeader.vue";

const authStore = useAuthStore();
const router = useRouter();

const route = useRoute();

const pageTitle = computed(() => {
  switch (route.name) {
    case "admin-users":
      return "Usuarios administrativos";
    case "change-password":
      return "Cambiar contraseña";
    default:
      return "Resumen";
  }
});

const isDueno = computed(() => authStore.user?.rol === "dueno");

async function handleLogout(): Promise<void> {
  try {
    await authStore.logout();
    await router.push({ name: "login" });
  } catch (error) {
    console.error("Error al cerrar sesión:", error);
  }
}
</script>
