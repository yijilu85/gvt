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
import CameraZBuffer from "@/components/CameraZBuffer.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: "/",
      component: CameraZBuffer,
    },
    { path: "/documentation", component: Documentation },
    { path: "/camerazbuffer", component: CameraZBuffer },
  ],
});

export default router;
