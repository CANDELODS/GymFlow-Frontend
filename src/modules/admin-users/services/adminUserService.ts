import api from "@/services/api";
import type { AdminUser, RegisterAdminUserData } from "../types/adminUser";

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
};
