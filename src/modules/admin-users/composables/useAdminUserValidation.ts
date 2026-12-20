import { reactive } from "vue";
import type { RegisterAdminUserData } from "../types/adminUser";

export function useAdminUserValidation() {
  const errors = reactive({
    usuario: "",
    password: "",
    password_confirmation: "",
    rol: "",
    activo: "",
  });

  /**
   * Valida el nombre de usuario.
   */
  const validateUsuario = (usuario: string): boolean => {
    if (!usuario.trim()) {
      errors.usuario = "El usuario es obligatorio.";
      return false;
    }

    if (usuario.length < 5 || usuario.length > 100) {
      errors.usuario = "El usuario debe tener entre 5 y 100 caracteres.";
      return false;
    }

    errors.usuario = "";
    return true;
  };

  /**
   * Valida la contraseña.
   */
  const validatePassword = (password: string): boolean => {
    if (!password) {
      errors.password = "La contraseña es obligatoria.";
      return false;
    }

    if (password.length < 8 || password.length > 255) {
      errors.password = "La contraseña debe tener entre 8 y 255 caracteres.";
      return false;
    }

    if (!/\d/.test(password) || !/[^\p{L}\p{N}\s]/u.test(password)) {
      errors.password =
        "La contraseña debe contener un número y un carácter especial.";
      return false;
    }

    errors.password = "";
    return true;
  };

  /**
   * Valida la confirmación de contraseña.
   */
  const validatePasswordConfirmation = (
    password: string,
    confirmation: string
  ): boolean => {
    if (!confirmation) {
      errors.password_confirmation =
        "La confirmación de contraseña es obligatoria.";
      return false;
    }

    if (password !== confirmation) {
      errors.password_confirmation = "Las contraseñas no coinciden.";
      return false;
    }

    errors.password_confirmation = "";
    return true;
  };

  /**
   * Valida todos los campos del formulario.
   */
  const validateForm = (data: RegisterAdminUserData): boolean => {
    const usuarioValido = validateUsuario(data.usuario);
    const passwordValido = validatePassword(data.password);
    const confirmationValida = validatePasswordConfirmation(
      data.password,
      data.password_confirmation
    );

    // Ambos estados (activo e inactivo) son válidos.
    errors.activo = "";

    return usuarioValido && passwordValido && confirmationValida;
  };

  /**
   * Limpia todos los errores.
   */
  const clearErrors = () => {
    errors.usuario = "";
    errors.password = "";
    errors.password_confirmation = "";
    errors.rol = "";
    errors.activo = "";
  };

  return {
    errors,
    validateForm,
    validateUsuario,
    validatePassword,
    validatePasswordConfirmation,
    clearErrors,
  };
}
