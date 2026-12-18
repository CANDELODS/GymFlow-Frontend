/**
 * Roles disponibles para los usuarios administrativos.
 * Usamos type y no una interface para definir un conjunto cerrado de valores posibles.
 */
export type UserRole = "dueno" | "empleado";

/**
 * Representa al usuario administrativo autenticado.
 */
export interface AuthenticatedUser {
  id_usuario: number;
  usuario: string;
  rol: UserRole;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Datos necesarios para iniciar sesión.
 */
export interface LoginCredentials {
  usuario: string;
  password: string;
  remember?: boolean; // Propiedad opcional.
}

/**
 * Datos necesarios para cambiar la contraseña de un usuario administrativo.
 */
export interface ChangePasswordData {
  contrasena_actual: string;
  contrasena_nueva: string;
  contrasena_nueva_confirmacion: string;
}

/**
 * Respuesta exitosa del backend al cambiar la contraseña.
 */
export interface ChangePasswordResponse {
  mensaje: string;
}

/**
 * Estructura de los errores de validación devueltos por Laravel.
 * Record nos permite definir objetos cuyas propiedades siguen un patrón Record(Clave, Valor)
 */
export interface ValidationErrorResponse {
  message: string;
  errors: Record<string, string[]>;
}
