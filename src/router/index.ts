/**
 * router/index.ts
 *
 * Manual routes for ./src/pages/*.vue
 */

// Composables
import { createRouter, createWebHistory } from "vue-router";
import Index from "@/pages/index.vue";
import Documentation from "@/pages/Documentation.vue";
import ParametricSheet from "@/components/ParametricSheet.vue";
import CameraToonShader from "@/components/CameraToonShader.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: "/",
      component: CameraToonShader,
    },
    { path: "/documentation", component: Documentation },
    { path: "/toonshader", component: CameraToonShader },
  ],
});

export default router;
