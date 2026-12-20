import { createRouter, createWebHistory } from "vue-router";
import type { RouteRecordRaw } from "vue-router";

import LoginView from "@/modules/auth/views/LoginView.vue";
import AdminLayout from "@/layouts/AdminLayout.vue";
import ChangePasswordView from "@/modules/auth/views/ChangePasswordView.vue";
import AdminUsersView from "@/modules/admin-users/views/AdminUsersView.vue";

import { useAuthStore } from "@/stores/auth";

const routes: Array<RouteRecordRaw> = [
  {
    path: "/",
    redirect: { name: "login" },
  },
  {
    path: "/login",
    name: "login",
    component: LoginView,
    meta: {
      guestOnly: true,
    },
  },
  {
    path: "/admin",
    name: "admin",
    component: AdminLayout,
    meta: {
      requiresAuth: true,
    },
    children: [
      {
        path: "cambiar-contrasena",
        name: "change-password",
        component: ChangePasswordView,
      },
      {
        path: "usuarios",
        name: "admin-users",
        component: AdminUsersView,
        meta: {
          roles: ["dueno"],
        },
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
});

router.beforeEach((to) => {
  const authStore = useAuthStore();

  // Un usuario autenticado no debe volver al login.
  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return { name: "admin" };
  }

  // Las rutas protegidas requieren una sesión autenticada.
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return {
      name: "login",
      query: { redirect: to.fullPath },
    };
  }

  // Comprueba si el rol del usuario está autorizado para la ruta.
  if (
    // Comprobamos si la ruta tiene una lista de roles permitidos y si tiene elementos (roles?).
    to.meta.roles?.length &&
    (!authStore.user || !to.meta.roles.includes(authStore.user.rol))
  ) {
    return { name: "admin" };
  }
});

export default router;
