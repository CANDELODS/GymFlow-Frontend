import { ref } from "vue";

// Reglas de validación para el cambio de contraseña.
const CHANGE_PASSWORD_RULES = {
  contrasenaActual: {
    maxLength: 255,
  },
  contrasenaNueva: {
    minLength: 8,
    maxLength: 255,
  },
} as const;

export function useChangePasswordValidation() {
  // Referencias reactivas para almacenar los errores de cada campo.
  const contrasenaActualError = ref("");
  const contrasenaNuevaError = ref("");
  const contrasenaConfirmacionError = ref("");

  // Valida los tres campos del formulario.
  function validarFormulario(
    contrasenaActual: string,
    contrasenaNueva: string,
    contrasenaConfirmacion: string
  ): boolean {
    // Limpiamos los errores anteriores antes de validar nuevamente.
    contrasenaActualError.value = "";
    contrasenaNuevaError.value = "";
    contrasenaConfirmacionError.value = "";

    // Validamos la contraseña actual.
    if (!contrasenaActual) {
      contrasenaActualError.value = "La contraseña actual es obligatoria.";
    } else if (
      contrasenaActual.length > CHANGE_PASSWORD_RULES.contrasenaActual.maxLength
    ) {
      contrasenaActualError.value =
        "La contraseña actual no puede superar los 255 caracteres.";
    }
    //--- Contraseña Nueva ---

    // Comprobamos las condiciones de la nueva contraseña.
    const tieneLongitudMinima =
      contrasenaNueva.length >= CHANGE_PASSWORD_RULES.contrasenaNueva.minLength;

    const tieneLongitudMaxima =
      contrasenaNueva.length <= CHANGE_PASSWORD_RULES.contrasenaNueva.maxLength;

    const contieneNumero = /[0-9]/.test(contrasenaNueva);

    const contieneCaracterEspecial = /[^a-zA-Z0-9\s]/.test(contrasenaNueva);

    const esDiferente = contrasenaNueva !== contrasenaActual;
    // Aplicamos las validaciones en orden de prioridad de la nueva contraseña.
    if (!contrasenaNueva) {
      contrasenaNuevaError.value = "La nueva contraseña es obligatoria.";
    } else if (!tieneLongitudMinima) {
      contrasenaNuevaError.value =
        "La nueva contraseña debe tener al menos 8 caracteres.";
    } else if (!tieneLongitudMaxima) {
      contrasenaNuevaError.value =
        "La nueva contraseña no puede superar los 255 caracteres.";
    } else if (!contieneNumero) {
      contrasenaNuevaError.value =
        "La nueva contraseña debe contener al menos un número.";
    } else if (!contieneCaracterEspecial) {
      contrasenaNuevaError.value =
        "La nueva contraseña debe contener al menos un carácter especial.";
    } else if (!esDiferente) {
      contrasenaNuevaError.value =
        "La nueva contraseña debe ser diferente de la actual.";
    }

    //--- Fin Contraseña Nueva ---

    // Validamos la confirmación de la nueva contraseña.
    if (!contrasenaConfirmacion) {
      contrasenaConfirmacionError.value =
        "Debes confirmar la nueva contraseña.";
    } else if (contrasenaConfirmacion !== contrasenaNueva) {
      contrasenaConfirmacionError.value = "Las contraseñas no coinciden.";
    }

    // El formulario es válido únicamente si ninguno de los campos tiene errores.
    return (
      !contrasenaActualError.value &&
      !contrasenaNuevaError.value &&
      !contrasenaConfirmacionError.value
    );
  }

  return {
    contrasenaActualError,
    contrasenaNuevaError,
    contrasenaConfirmacionError,
    validarFormulario,
  };
}
