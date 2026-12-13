import axios from "axios";
// Esta instancia será usada en cada módulo, con esto evitamos configurarlo individualmebte.
const api = axios.create({
  baseURL: process.env.VUE_APP_API_URL, // Dirección base del Backend Laravel.
  withCredentials: true, // Permite enviar y recibir cookies.
  withXSRFToken: true, // Permite enviar el token CSRF en las solicitudes correspondientes automáticamente.
  headers: {
    Accept: "application/json",
  },
});

export default api;
