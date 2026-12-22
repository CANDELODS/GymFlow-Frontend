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

/**
 * Parámetros disponibles para consultar usuarios administrativos.
 */
export interface AdminUsersFilters {
  usuario?: string;
  page?: number;
}

/**
 * Metadatos de paginación de usuarios administrativos.
 */
export interface AdminUsersPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

/**
 * Respuesta paginada de usuarios administrativos.
 */
export interface AdminUsersResponse {
  data: AdminUser[];
  meta: AdminUsersPagination;
}
