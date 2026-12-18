// Importación de nuestra instancia de Axios (services/api.ts)
import api from "@/services/api";
// Importamos el tipado de datos de la autenticación
import type {
  AuthenticatedUser,
  LoginCredentials,
  ChangePasswordData,
  ChangePasswordResponse,
} from "@/modules/auth/types/auth";

const authService = {
  async getCsrfCookie(): Promise<void> {
    await api.get("/sanctum/csrf-cookie");
  },

  async login(credentials: LoginCredentials): Promise<void> {
    // Antes de enviar las credenciales del backend, solicitamos la cookie CSRF
    await this.getCsrfCookie();
    await api.post("/login", credentials);
  },

  async getAuthenticatedUser(): Promise<AuthenticatedUser> {
    const { data } = await api.get<AuthenticatedUser>("/api/user");

    return data;
  },

  async logout(): Promise<void> {
    await api.post("/logout");
  },

  /**
   * Cambia la contraseña del usuario administrativo autenticado.
   */
  async changePassword(
    passwordData: ChangePasswordData
  ): Promise<ChangePasswordResponse> {
    const { data } = await api.put<ChangePasswordResponse>(
      "/api/usuario/contrasena",
      passwordData
    );
    return data;
  },
};

export default authService;
