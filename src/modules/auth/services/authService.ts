// Importación de nuestra instancia de Axios (services/api.ts)
import api from "@/services/api";
// Importamos el tipado de datos de la autenticación
import type {
  AuthenticatedUser,
  LoginCredentials,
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
};

export default authService;
