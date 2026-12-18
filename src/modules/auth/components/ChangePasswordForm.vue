<template>
  <form class="change-password-form" novalidate @submit.prevent="handleSubmit">
    <!-- Campo de contraseña actual -->
    <div class="form-field">
      <label class="form-field__label" for="contrasena-actual">
        Contraseña actual
      </label>

      <div class="change-password-form__input-wrapper">
        <LockKeyhole
          class="change-password-form__input-icon"
          :size="20"
          :stroke-width="1.8"
          aria-hidden="true"
        />

        <input
          id="contrasena-actual"
          v-model="contrasenaActual"
          class="form-field__input change-password-form__input"
          :class="{
            'form-field__input--error': contrasenaActualError,
          }"
          :type="showCurrentPassword ? 'text' : 'password'"
          placeholder="Ingresa tu contraseña actual"
          maxlength="255"
          required
          autocomplete="current-password"
          :aria-invalid="!!contrasenaActualError"
          :aria-describedby="
            contrasenaActualError ? 'contrasena-actual-error' : undefined
          "
        />

        <!-- Botón para mostrar u ocultar la contraseña actual -->
        <button
          class="change-password-form__password-toggle"
          type="button"
          :aria-label="
            showCurrentPassword
              ? 'Ocultar contraseña actual'
              : 'Mostrar contraseña actual'
          "
          :aria-pressed="showCurrentPassword"
          @click="showCurrentPassword = !showCurrentPassword"
        >
          <EyeOff
            v-if="!showCurrentPassword"
            :size="20"
            :stroke-width="1.8"
            aria-hidden="true"
          />

          <Eye v-else :size="20" :stroke-width="1.8" aria-hidden="true" />
        </button>
      </div>

      <p
        v-if="contrasenaActualError"
        id="contrasena-actual-error"
        class="form-field__error"
      >
        {{ contrasenaActualError }}
      </p>
    </div>

    <!-- Campo de nueva contraseña -->
    <div class="form-field">
      <label class="form-field__label" for="contrasena-nueva">
        Nueva contraseña
      </label>

      <div class="change-password-form__input-wrapper">
        <LockKeyhole
          class="change-password-form__input-icon"
          :size="20"
          :stroke-width="1.8"
          aria-hidden="true"
        />

        <input
          id="contrasena-nueva"
          v-model="contrasenaNueva"
          class="form-field__input change-password-form__input"
          :class="{
            'form-field__input--error': contrasenaNuevaError,
          }"
          :type="showNewPassword ? 'text' : 'password'"
          placeholder="Ingresa tu nueva contraseña"
          minlength="8"
          maxlength="255"
          required
          autocomplete="new-password"
          :aria-invalid="!!contrasenaNuevaError"
          :aria-describedby="
            contrasenaNuevaError ? 'contrasena-nueva-error' : undefined
          "
        />

        <!-- Botón para mostrar u ocultar la nueva contraseña -->
        <button
          class="change-password-form__password-toggle"
          type="button"
          :aria-label="
            showNewPassword
              ? 'Ocultar nueva contraseña'
              : 'Mostrar nueva contraseña'
          "
          :aria-pressed="showNewPassword"
          @click="showNewPassword = !showNewPassword"
        >
          <EyeOff
            v-if="!showNewPassword"
            :size="20"
            :stroke-width="1.8"
            aria-hidden="true"
          />

          <Eye v-else :size="20" :stroke-width="1.8" aria-hidden="true" />
        </button>
      </div>

      <p
        v-if="contrasenaNuevaError"
        id="contrasena-nueva-error"
        class="form-field__error"
      >
        {{ contrasenaNuevaError }}
      </p>

      <p class="change-password-form__hint">
        Mínimo 8 caracteres, al menos un número y un carácter especial.
      </p>
    </div>

    <!-- Campo de confirmación de nueva contraseña -->
    <div class="form-field">
      <label class="form-field__label" for="contrasena-nueva-confirmacion">
        Confirmar nueva contraseña
      </label>

      <div class="change-password-form__input-wrapper">
        <LockKeyhole
          class="change-password-form__input-icon"
          :size="20"
          :stroke-width="1.8"
          aria-hidden="true"
        />

        <input
          id="contrasena-nueva-confirmacion"
          v-model="contrasenaConfirmacion"
          class="form-field__input change-password-form__input"
          :class="{
            'form-field__input--error': contrasenaConfirmacionError,
          }"
          :type="showConfirmationPassword ? 'text' : 'password'"
          placeholder="Confirma tu nueva contraseña"
          maxlength="255"
          required
          autocomplete="new-password"
          :aria-invalid="!!contrasenaConfirmacionError"
          :aria-describedby="
            contrasenaConfirmacionError
              ? 'contrasena-confirmacion-error'
              : undefined
          "
        />

        <!-- Botón para mostrar u ocultar la confirmación -->
        <button
          class="change-password-form__password-toggle"
          type="button"
          :aria-label="
            showConfirmationPassword
              ? 'Ocultar confirmación'
              : 'Mostrar confirmación'
          "
          :aria-pressed="showConfirmationPassword"
          @click="showConfirmationPassword = !showConfirmationPassword"
        >
          <EyeOff
            v-if="!showConfirmationPassword"
            :size="20"
            :stroke-width="1.8"
            aria-hidden="true"
          />

          <Eye v-else :size="20" :stroke-width="1.8" aria-hidden="true" />
        </button>
      </div>

      <p
        v-if="contrasenaConfirmacionError"
        id="contrasena-confirmacion-error"
        class="form-field__error"
      >
        {{ contrasenaConfirmacionError }}
      </p>
    </div>

    <!-- Mensaje general de error recibido desde la vista -->
    <p v-if="errorMessage" class="change-password-form__error" role="alert">
      {{ errorMessage }}
    </p>

    <!-- Botón para enviar el formulario -->
    <button
      class="button button--primary change-password-form__submit"
      type="submit"
      :disabled="isLoading"
    >
      <span>
        {{ isLoading ? "Actualizando contraseña..." : "Actualizar contraseña" }}
      </span>

      <Save v-if="!isLoading" :size="20" :stroke-width="2" aria-hidden="true" />
    </button>
  </form>
</template>

<script setup lang="ts">
import { ref, defineProps, defineEmits } from "vue";

import { LockKeyhole, Eye, EyeOff, Save } from "lucide-vue-next";

import { useChangePasswordValidation } from "@/modules/auth/composables/useChangePasswordValidation";

import type { ChangePasswordData } from "@/modules/auth/types/auth";

// Propiedades recibidas desde ChangePasswordView.vue.
const props = defineProps<{
  isLoading: boolean;
  errorMessage: string;
}>();

// Evento que enviará los datos validados a la vista.
const emit = defineEmits<{
  submit: [passwordData: ChangePasswordData];
}>();

// Datos del formulario.
const contrasenaActual = ref("");
const contrasenaNueva = ref("");
const contrasenaConfirmacion = ref("");

// Validaciones del formulario.
const {
  contrasenaActualError,
  contrasenaNuevaError,
  contrasenaConfirmacionError,
  validarFormulario,
} = useChangePasswordValidation();

// Control de visibilidad independiente para cada contraseña.
const showCurrentPassword = ref(false);
const showNewPassword = ref(false);
const showConfirmationPassword = ref(false);

// Envío del formulario.
function handleSubmit(): void {
  // Evitamos enviar los datos mientras exista una solicitud en curso.
  if (props.isLoading) {
    return;
  }

  // Comprobamos que los tres campos cumplan las reglas de validación.
  if (
    !validarFormulario(
      contrasenaActual.value,
      contrasenaNueva.value,
      contrasenaConfirmacion.value
    )
  ) {
    return;
  }

  // Emitimos los datos para que la vista gestione la solicitud al backend.
  emit("submit", {
    contrasena_actual: contrasenaActual.value,
    contrasena_nueva: contrasenaNueva.value,
    contrasena_nueva_confirmacion: contrasenaConfirmacion.value,
  });
}
</script>
