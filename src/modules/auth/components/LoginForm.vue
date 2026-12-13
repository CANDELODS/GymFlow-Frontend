<template>
  <form class="login-card__form" novalidate @submit.prevent="handleSubmit">
    <h1 id="login-title" class="login-card__title">Iniciar sesión</h1>

    <!-- Campo de usuario -->
    <div class="form-field">
      <label class="form-field__label" for="usuario"> Usuario </label>

      <div class="login-card__input-wrapper">
        <UserRound
          class="login-card__input-icon"
          :size="20"
          :stroke-width="1.8"
          aria-hidden="true"
        />

        <input
          id="usuario"
          v-model.trim="usuario"
          class="form-field__input login-card__input"
          :class="{ 'form-field__input--error': usuarioError }"
          type="text"
          placeholder="Ingresa tu usuario"
          minlength="5"
          maxlength="100"
          required
          autocomplete="username"
          :aria-invalid="!!usuarioError"
          :aria-describedby="usuarioError ? 'usuario-error' : undefined"
        />
      </div>

      <p v-if="usuarioError" id="usuario-error" class="form-field__error">
        {{ usuarioError }}
      </p>
    </div>

    <!-- Campo de contraseña -->
    <div class="form-field">
      <label class="form-field__label" for="password"> Contraseña </label>

      <div class="login-card__input-wrapper">
        <LockKeyhole
          class="login-card__input-icon"
          :size="20"
          :stroke-width="1.8"
          aria-hidden="true"
        />

        <input
          id="password"
          v-model="password"
          class="form-field__input login-card__input"
          :class="{ 'form-field__input--error': passwordError }"
          :type="showPassword ? 'text' : 'password'"
          placeholder="Ingresa tu contraseña"
          minlength="8"
          maxlength="255"
          required
          autocomplete="current-password"
          :aria-invalid="!!passwordError"
          :aria-describedby="passwordError ? 'password-error' : undefined"
        />

        <!-- Botón para mostrar u ocultar la contraseña -->
        <button
          class="login-card__password-toggle"
          type="button"
          :aria-label="
            showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
          "
          :aria-pressed="showPassword"
          @click="showPassword = !showPassword"
        >
          <EyeOff
            v-if="!showPassword"
            :size="20"
            :stroke-width="1.8"
            aria-hidden="true"
          />

          <Eye v-else :size="20" :stroke-width="1.8" aria-hidden="true" />
        </button>
      </div>

      <p v-if="passwordError" id="password-error" class="form-field__error">
        {{ passwordError }}
      </p>
    </div>

    <!-- role indica a las tecnologías de asistencia que esto es una alerta importante -->
    <p v-if="errorMessage" class="login-card__error" role="alert">
      {{ errorMessage }}
    </p>

    <!-- Deshabilitamos el botón mientras isLoading = true -->
    <button
      class="button button--primary login-card__submit"
      type="submit"
      :disabled="isLoading"
    >
      <span>
        {{ isLoading ? "Iniciando sesión..." : "Iniciar sesión" }}
      </span>

      <ArrowRight
        v-if="!isLoading"
        class="login-card__submit-icon"
        :size="20"
        :stroke-width="2"
        aria-hidden="true"
      />
    </button>
  </form>
</template>

<script setup lang="ts">
import { ref, defineProps, defineEmits } from "vue";

import {
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-vue-next";

import { useLoginValidation } from "@/modules/auth/composables/useLoginValidation";

import type { LoginCredentials } from "@/modules/auth/types/auth";

defineProps<{
  isLoading: boolean;
  errorMessage: string;
}>();

const emit = defineEmits<{
  submit: [credentials: LoginCredentials];
}>();

// Datos del formulario
const usuario = ref("");
const password = ref("");

// Validación del formulario
const { usuarioError, passwordError, validarFormulario } = useLoginValidation();

// Visibilidad de la contraseña
const showPassword = ref(false);

// Envío del formulario
function handleSubmit(): void {
  // Evitamos enviar los datos si existen errores de validación
  if (!validarFormulario(usuario.value, password.value)) {
    return;
  }

  // Emitimos el evento "submit" con los datos del formulario
  emit("submit", {
    usuario: usuario.value,
    password: password.value,
  });
}
</script>
