<template>
  <header class="admin-header">
    <!-- Información de la página -->
    <div class="admin-header__page">
      <span class="admin-header__brand">MI GIMNASIO</span>
      <h1 class="admin-header__title">{{ pageTitle }}</h1>
    </div>

    <!-- Información del usuario -->
    <div class="admin-header__user">
      <button
        type="button"
        class="admin-header__user-button"
        :aria-expanded="isMenuOpen"
        @click="isMenuOpen = !isMenuOpen"
      >
        <span class="admin-header__user-info">
          <span class="admin-header__username">{{ username }}</span>
          <span class="admin-header__role">{{ roleLabel }}</span>
        </span>

        <ChevronDown
          class="admin-header__chevron"
          :class="{ 'admin-header__chevron--open': isMenuOpen }"
        />
      </button>

      <!-- Menú desplegable -->
      <div v-if="isMenuOpen" class="admin-header__dropdown">
        <!-- Cambiar Contraseña -->
        <button
          type="button"
          class="admin-header__dropdown-item"
          @click="handleChangePassword"
        >
          <KeyRound class="admin-header__dropdown-icon" />
          <span>Cambiar contraseña</span>
        </button>
        <!-- Cerrar sesión -->
        <button
          type="button"
          class="admin-header__dropdown-item"
          @click="handleLogout"
        >
          <LogOut class="admin-header__dropdown-icon" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import { computed, defineEmits, defineProps, ref } from "vue";
import { ChevronDown, LogOut, KeyRound } from "lucide-vue-next";
import type { UserRole } from "@/modules/auth/types/auth";

const props = defineProps<{
  pageTitle: string;
  username: string;
  userRole: UserRole;
}>();

const emit = defineEmits<{
  logout: [];
}>();

const router = useRouter();

const isMenuOpen = ref(false);

const roleLabel = computed(() =>
  props.userRole === "dueno" ? "Dueño" : "Empleado"
);

function handleChangePassword(): void {
  isMenuOpen.value = false;
  router.push({ name: "change-password" });
}

function handleLogout(): void {
  isMenuOpen.value = false;
  emit("logout");
}
</script>
