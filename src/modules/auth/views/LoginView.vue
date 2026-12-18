<template>
  <main class="login-page">
    <section class="login-card" aria-labelledby="login-title">
      <header class="login-card__brand">
        <img :src="logo" alt="GymFlow" class="login-card__logo" />

        <p class="login-card__tagline">Tu gimnasio, mejor organizado.</p>
      </header>

      <!-- Mensaje de éxito después de cambiar la contraseña -->
      <Transition name="notification">
        <p v-if="successMessage" class="login-card__success" role="status">
          {{ successMessage }}
        </p>
      </Transition>
      <!-- Bindeamos las variables y ejecutamos handleLogin cuando recibamos el evento "submit" -->
      <LoginForm
        :is-loading="authStore.isLoading"
        :error-message="errorMessage"
        @submit="handleLogin"
      />
    </section>
  </main>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import { isAxiosError } from "axios";
import { useRoute, useRouter } from "vue-router";

import { useAuthStore } from "@/stores/auth";
import LoginForm from "@/modules/auth/components/LoginForm.vue";

import type {
  LoginCredentials,
  ValidationErrorResponse,
} from "@/modules/auth/types/auth";

import logo from "@/assets/images/GymFlow_Logo_Sin_Fondo.png";

const authStore = useAuthStore();

const route = useRoute();
const router = useRouter();

// Mensaje de error
const errorMessage = ref("");

// Mensaje de éxito después de cambiar la contraseña.
const successMessage = ref(
  route.query.passwordChanged === "true"
    ? "Tu contraseña se actualizó correctamente. Inicia sesión con tu nueva contraseña."
    : ""
);

let successMessageTimeout: ReturnType<typeof setTimeout>;

onMounted(() => {
  if (successMessage.value) {
    successMessageTimeout = setTimeout(() => {
      successMessage.value = "";
    }, 7000);
  }
});
// Limpiamos el temporizador si el componente se destruye antes de que termine la espera
onUnmounted(() => {
  clearTimeout(successMessageTimeout);
});

// Inicio de sesión
async function handleLogin(credentials: LoginCredentials): Promise<void> {
  errorMessage.value = "";

  try {
    await authStore.login(credentials);

    // Recuperamos la ruta de destino.
    const redirect = route.query.redirect;

    if (
      typeof redirect === "string" &&
      redirect.startsWith("/") &&
      !redirect.startsWith("//")
    ) {
      // Le indicamos a Vue que navegue a la ruta recuperada.
      await router.push(redirect);
    } else {
      await router.push({ name: "admin" });
    }
  } catch (error) {
    if (isAxiosError<ValidationErrorResponse>(error)) {
      const errors = error.response?.data.errors;

      errorMessage.value =
        /* Si errors existe comprueba si usuario existe, si existe accede al primer elemento
           del arreglo, si no existen errores, busca el primer error de password, si tampoco
           existe, utiliza el mensaje general de Laravel, si no, usa el mensaje predeterminado.
        */
        errors?.usuario?.[0] ??
        errors?.password?.[0] ??
        error.response?.data.message ??
        "No fue posible iniciar sesión.";
    } else {
      errorMessage.value = "Ocurrió un error inesperado.";
    }
  }
}
</script>
