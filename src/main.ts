import { createApp } from "vue";
import { createPinia } from "pinia";
import "normalize.css";
import "@/scss/app.scss";
import App from "./App.vue";
import router from "./router";

import { useAuthStore } from "./stores/auth";

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);

// Preparamos la app antes de mostrarla.
async function bootstrap() {
  // Accedemos al authStore y le pasamos la instancia de pinia, ya que estamos fuera del contexto de un componente Vue.
  const authStore = useAuthStore(pinia);

  try {
    await authStore.restoreSession();
  } catch (error) {
    console.error("Error al recuperar la sesión:", error);
  }

  app.use(router);
  app.mount("#app");
}

void bootstrap();
