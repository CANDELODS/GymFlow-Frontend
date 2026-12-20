<template>
  <aside class="admin-sidebar">
    <!-- Identidad de GymFlow -->
    <div class="admin-sidebar__brand">
      <img :src="logo" alt="GymFlow" class="admin-sidebar__logo" />
    </div>

    <!-- Navegación principal -->
    <nav class="admin-sidebar__navigation" aria-label="Navegación principal">
      <div class="admin-sidebar__section">
        <p class="admin-sidebar__section-title">MENÚ PRINCIPAL</p>

        <ul class="admin-sidebar__list">
          <li>
            <RouterLink
              :to="{ name: 'admin' }"
              class="admin-sidebar__link"
              exact-active-class="admin-sidebar__link--active"
            >
              <LayoutDashboard class="admin-sidebar__icon" />
              <span>Resumen</span>
            </RouterLink>
          </li>

          <li>
            <span class="admin-sidebar__link admin-sidebar__link--disabled">
              <UsersRound class="admin-sidebar__icon" />
              <span>Clientes</span>
            </span>
          </li>

          <li>
            <span class="admin-sidebar__link admin-sidebar__link--disabled">
              <CreditCard class="admin-sidebar__icon" />
              <span>Membresías</span>
            </span>
          </li>

          <li>
            <span class="admin-sidebar__link admin-sidebar__link--disabled">
              <Tags class="admin-sidebar__icon" />
              <span>Tipos de membresía</span>
            </span>
          </li>
        </ul>
      </div>

      <!-- Opciones exclusivas del dueño -->
      <div v-if="isDueno" class="admin-sidebar__section">
        <p class="admin-sidebar__section-title">ADMINISTRACIÓN</p>

        <ul class="admin-sidebar__list">
          <li>
            <RouterLink
              :to="{ name: 'admin-users' }"
              class="admin-sidebar__link"
              active-class="admin-sidebar__link--active"
            >
              <ShieldCheck class="admin-sidebar__icon" />
              <span>Usuarios administrativos</span>
            </RouterLink>
          </li>
        </ul>
      </div>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { defineProps } from "vue";
import {
  LayoutDashboard,
  UsersRound,
  CreditCard,
  Tags,
  ShieldCheck,
} from "lucide-vue-next";

import logo from "@/assets/images/GymFlow_Logo_Sin_Fondo.png";

defineProps<{
  isDueno: boolean;
}>();
</script>
