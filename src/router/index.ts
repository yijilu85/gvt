/**
 * router/index.ts
 *
 * Manual routes for ./src/pages/*.vue
 */

// Composables
import { createRouter, createWebHistory } from "vue-router";
import Index from "@/pages/index.vue";
import Documentation from "@/pages/Documentation.vue";
import TorusTexture from "@/components/TorusTexture.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: "/",
      component: TorusTexture,
    },
    { path: "/documentation", component: Documentation },
    { path: "/torustexture", component: TorusTexture },
  ],
});

export default router;
