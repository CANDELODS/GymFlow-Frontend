import { ref } from "vue";

// Reglas de validación del formulario de inicio de sesión
const LOGIN_VALIDATION_RULES = {
  usuario: {
    minLength: 5,
    maxLength: 100,
  },
  password: {
    minLength: 8,
    maxLength: 255,
  },
} as const; // Constantes de configuración, no cambian durante la ejecución.

export function useLoginValidation() {
  // Mensajes de validación
  const usuarioError = ref("");
  const passwordError = ref("");

  // Validación del formulario
  function validarFormulario(usuario: string, password: string): boolean {
    usuarioError.value = "";
    passwordError.value = "";

    // Validamos el nombre de usuario
    if (!usuario) {
      usuarioError.value = "El nombre de usuario es obligatorio.";
    } else if (usuario.length < LOGIN_VALIDATION_RULES.usuario.minLength) {
      usuarioError.value =
        "El nombre de usuario debe tener al menos 5 caracteres.";
    } else if (usuario.length > LOGIN_VALIDATION_RULES.usuario.maxLength) {
      usuarioError.value =
        "El nombre de usuario no puede superar los 100 caracteres.";
    }

    // Validamos la contraseña
    if (!password) {
      passwordError.value = "La contraseña es obligatoria.";
    } else if (password.length < LOGIN_VALIDATION_RULES.password.minLength) {
      passwordError.value = "La contraseña debe tener al menos 8 caracteres.";
    } else if (password.length > LOGIN_VALIDATION_RULES.password.maxLength) {
      passwordError.value =
        "La contraseña no puede superar los 255 caracteres.";
    }
    /*Si !usuarioError.value = "", entonces no hay error en el usuario,
    lo mismo para passwordError.value. Si ambos son "", entonces el formulario es válido.
    */
    return !usuarioError.value && !passwordError.value;
  }

  return {
    usuarioError,
    passwordError,
    validarFormulario,
  };
}
