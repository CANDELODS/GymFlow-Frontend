/**
 * Roles disponibles para los usuarios administrativos.
 */
export type AdminUserRole = "dueno" | "empleado";

/**
 * Datos necesarios para registrar un usuario administrativo.
 */
export interface RegisterAdminUserData {
  usuario: string;
  password: string;
  password_confirmation: string;
  rol: AdminUserRole;
  activo: boolean;
}

/**
 * Información de un usuario administrativo registrado.
 */
export interface AdminUser {
  id_usuario: number;
  usuario: string;
  rol: AdminUserRole;
  activo: boolean;
}
