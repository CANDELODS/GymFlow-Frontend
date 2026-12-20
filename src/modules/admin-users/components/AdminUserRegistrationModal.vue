<template>
  <div class="admin-user-modal-overlay">
    <section
      class="admin-user-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-user-modal-title"
    >
      <!-- Encabezado del modal -->
      <header class="admin-user-modal__header">
        <div>
          <h2 id="admin-user-modal-title" class="admin-user-modal__title">
            Registrar usuario administrativo
          </h2>

          <p class="admin-user-modal__description">
            Completa los siguientes campos para registrar un nuevo usuario.
          </p>
        </div>

        <button
          class="admin-user-modal__close"
          type="button"
          aria-label="Cerrar modal"
          :disabled="isLoading"
          @click="handleClose"
        >
          <X :size="22" aria-hidden="true" />
        </button>
      </header>

      <!-- Formulario de registro -->
      <form class="admin-user-form" novalidate @submit.prevent="handleSubmit">
        <!-- Nombre de usuario -->
        <div class="form-field">
          <label class="form-field__label" for="admin-user"> Usuario </label>

          <input
            id="admin-user"
            v-model="usuario"
            class="form-field__input"
            :class="{ 'form-field__input--error': errors.usuario }"
            type="text"
            placeholder="Ingresa el nombre de usuario"
            minlength="5"
            maxlength="100"
            autocomplete="off"
            required
            :aria-invalid="!!errors.usuario"
            :aria-describedby="errors.usuario ? 'admin-user-error' : undefined"
          />

          <p
            v-if="errors.usuario"
            id="admin-user-error"
            class="form-field__error"
          >
            {{ errors.usuario }}
          </p>
        </div>

        <!-- Rol y estado -->
        <div class="admin-user-form__row">
          <div class="form-field">
            <label class="form-field__label" for="admin-user-role"> Rol </label>

            <select
              id="admin-user-role"
              v-model="rol"
              class="form-field__select"
              :class="{ 'form-field__input--error': errors.rol }"
              required
              :aria-invalid="!!errors.rol"
              :aria-describedby="
                errors.rol ? 'admin-user-role-error' : undefined
              "
            >
              <option value="" disabled>Selecciona un rol</option>
              <option value="dueno">Dueño</option>
              <option value="empleado">Empleado</option>
            </select>

            <p
              v-if="errors.rol"
              id="admin-user-role-error"
              class="form-field__error"
            >
              {{ errors.rol }}
            </p>
          </div>

          <div class="form-field">
            <label class="form-field__label" for="admin-user-status">
              Estado
            </label>

            <select
              id="admin-user-status"
              v-model="activo"
              class="form-field__select"
            >
              <!-- Guardamos booleanos reales y no cadenas de texto, por eso usamos :value -->
              <option :value="true">Activo</option>
              <option :value="false">Inactivo</option>
            </select>
          </div>
        </div>

        <!-- Contraseña -->
        <div class="form-field">
          <label class="form-field__label" for="admin-user-password">
            Contraseña
          </label>

          <div class="admin-user-form__password-wrapper">
            <input
              id="admin-user-password"
              v-model="password"
              class="form-field__input"
              :class="{ 'form-field__input--error': errors.password }"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Ingresa una contraseña"
              minlength="8"
              maxlength="255"
              autocomplete="new-password"
              required
              :aria-invalid="!!errors.password"
              :aria-describedby="
                errors.password ? 'admin-user-password-error' : undefined
              "
            />

            <button
              class="admin-user-form__password-toggle"
              type="button"
              :aria-label="
                showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
              "
              :aria-pressed="showPassword"
              @click="showPassword = !showPassword"
            >
              <EyeOff v-if="!showPassword" :size="20" aria-hidden="true" />
              <Eye v-else :size="20" aria-hidden="true" />
            </button>
          </div>

          <p
            v-if="errors.password"
            id="admin-user-password-error"
            class="form-field__error"
          >
            {{ errors.password }}
          </p>

          <p class="form-field__help">
            Mínimo 8 caracteres, al menos un número y un carácter especial.
          </p>
        </div>

        <!-- Confirmación de contraseña -->
        <div class="form-field">
          <label
            class="form-field__label"
            for="admin-user-password-confirmation"
          >
            Confirmar contraseña
          </label>

          <div class="admin-user-form__password-wrapper">
            <input
              id="admin-user-password-confirmation"
              v-model="passwordConfirmation"
              class="form-field__input"
              :class="{
                'form-field__input--error': errors.password_confirmation,
              }"
              :type="showPasswordConfirmation ? 'text' : 'password'"
              placeholder="Confirma la contraseña"
              maxlength="255"
              autocomplete="new-password"
              required
              :aria-invalid="!!errors.password_confirmation"
              :aria-describedby="
                errors.password_confirmation
                  ? 'admin-user-password-confirmation-error'
                  : undefined
              "
            />

            <button
              class="admin-user-form__password-toggle"
              type="button"
              :aria-label="
                showPasswordConfirmation
                  ? 'Ocultar confirmación'
                  : 'Mostrar confirmación'
              "
              :aria-pressed="showPasswordConfirmation"
              @click="showPasswordConfirmation = !showPasswordConfirmation"
            >
              <EyeOff
                v-if="!showPasswordConfirmation"
                :size="20"
                aria-hidden="true"
              />
              <Eye v-else :size="20" aria-hidden="true" />
            </button>
          </div>

          <p
            v-if="errors.password_confirmation"
            id="admin-user-password-confirmation-error"
            class="form-field__error"
          >
            {{ errors.password_confirmation }}
          </p>
        </div>

        <!-- Mensaje general de error -->
        <p v-if="errorMessage" class="admin-user-form__error" role="alert">
          {{ errorMessage }}
        </p>

        <!-- Acciones del formulario -->
        <footer class="admin-user-form__actions">
          <button
            class="button button--secondary"
            type="button"
            :disabled="isLoading"
            @click="handleClose"
          >
            Cancelar
          </button>

          <button
            class="button button--primary"
            type="submit"
            :disabled="isLoading"
          >
            {{ isLoading ? "Registrando..." : "Registrar usuario" }}
            <Save v-if="!isLoading" :size="18" aria-hidden="true" />
          </button>
        </footer>
      </form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits, ref } from "vue";

import { Eye, EyeOff, Save, X } from "lucide-vue-next";

import { useAdminUserValidation } from "@/modules/admin-users/composables/useAdminUserValidation";

import type {
  AdminUserRole,
  RegisterAdminUserData,
} from "@/modules/admin-users/types/adminUser";

// Propiedades recibidas desde el componente padre.
const props = defineProps<{
  isLoading: boolean;
  errorMessage: string;
}>();

// Eventos que enviará el formulario al componente padre.
const emit = defineEmits<{
  close: [];
  submit: [userData: RegisterAdminUserData];
}>();

// Datos del formulario.
const usuario = ref("");
const rol = ref<AdminUserRole>("empleado");
const activo = ref(true);
const password = ref("");
const passwordConfirmation = ref("");

// Control de visibilidad de las contraseñas.
const showPassword = ref(false);
const showPasswordConfirmation = ref(false);

// Validaciones del formulario.
const { errors, validateForm, clearErrors } = useAdminUserValidation();

// Envío del formulario.
function handleSubmit(): void {
  // Evitamos enviar los datos mientras exista una solicitud en curso.
  if (props.isLoading) {
    return;
  }

  // Validamos todos los campos antes de continuar.
  if (
    !validateForm({
      usuario: usuario.value,
      password: password.value,
      password_confirmation: passwordConfirmation.value,
      rol: rol.value,
      activo: activo.value,
    })
  ) {
    return;
  }

  // Emitimos los datos validados al componente padre.
  emit("submit", {
    usuario: usuario.value,
    password: password.value,
    password_confirmation: passwordConfirmation.value,
    rol: rol.value as AdminUserRole,
    activo: activo.value,
  });
}

// Cierre del modal.
function handleClose(): void {
  if (props.isLoading) {
    return;
  }

  clearErrors();
  emit("close");
}
</script>
