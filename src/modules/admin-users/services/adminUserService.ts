import api from "@/services/api";
import type {
  AdminUser,
  AdminUsersFilters,
  AdminUsersResponse,
  RegisterAdminUserData,
} from "../types/adminUser";

/**
 * Servicio para gestionar usuarios administrativos.
 */
export const adminUserService = {
  /**
   * Registra un nuevo usuario administrativo.
   */
  async register(data: RegisterAdminUserData): Promise<AdminUser> {
    const response = await api.post<AdminUser>(
      "/api/usuarios-administrativos",
      data
    );

    return response.data;
  },

  /**
   * Consulta los usuarios administrativos registrados.
   */
  async getAll(filters: AdminUsersFilters = {}): Promise<AdminUsersResponse> {
    const response = await api.get<AdminUsersResponse>(
      "/api/usuarios-administrativos",
      {
        params: filters,
      }
    );
    return response.data;
  },
};
