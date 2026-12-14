<template>
  <TresPerspectiveCamera ref="cameraRef" :position="camPos" :fov="45" />

  <TresGroup :rotation="sceneEuler">
    <TresMesh :geometry="floor" :material="floorMaterial" />

    <TresMesh
      :geometry="sphere"
      :material="greenMaterial"
      :position="GREEN_POS"
    />
    <TresMesh :geometry="torus" :material="redMaterial" :position="TORUS_POS" />
    <TresMesh
      :geometry="sphere"
      :material="blueMaterial"
      :position="BLUE_POS"
    />

    <TresMesh
      v-for="light in lights"
      :key="light.id"
      :position="light.position"
    >
      <TresSphereGeometry :args="[LIGHT_SIZE, 16, 16]" />
      <TresMeshBasicMaterial color="#FFE680" />
    </TresMesh>
  </TresGroup>
</template>

<script setup lang="ts">
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Euler,
  ShaderMaterial,
  Vector3,
  type PerspectiveCamera,
} from "three";
import { computed, ref, watchEffect } from "vue";
import { useLoop } from "@tresjs/core";

const props = withDefaults(
  defineProps<{
    recursionDepth?: number;
    cameraPosition?: { x: number; y: number; z: number };
    sceneRotation?: { x: number; y: number };
    lightStep?: number;
    toon?: boolean;
  }>(),
  {
    recursionDepth: 4,
    cameraPosition: () => ({ x: 0, y: 1.5, z: 9 }),
    sceneRotation: () => ({ x: 0, y: 0 }),
    lightStep: 0,
    toon: false,
  },
);

type Vec3 = [number, number, number];
const DEG = Math.PI / 180;

const FLOOR_Y = -1;
const FLOOR_SIZE = 14;
const SPHERE_RADIUS = 1;
const TORUS_R = 1.1;
const TORUS_r = 0.55;

const GREEN_POS: Vec3 = [-2.7, FLOOR_Y + SPHERE_RADIUS, 0];
const TORUS_POS: Vec3 = [0, FLOOR_Y + TORUS_R + TORUS_r, 0];
const BLUE_POS: Vec3 = [2.7, FLOOR_Y + SPHERE_RADIUS, 0];

const LIGHT_ORBIT_RADIUS = 5;
const LIGHT_SIZE = 0.3;
const LIGHT_HEIGHT = TORUS_POS[1];
const LIGHT_STEP_DEG = 10;
const LIGHT_SETUP = [
  { id: "licht-1", offset: 45, intensity: 0.9 },
  { id: "licht-2", offset: 225, intensity: 0.5 },
];

const camPos = computed<Vec3>(() => [
  props.cameraPosition.x,
  props.cameraPosition.y,
  props.cameraPosition.z,
]);

// Szenenrotation in Grad -> Euler in Radiant (gilt für Modelle, Boden und Lichter)
const sceneEuler = computed(
  () =>
    new Euler(props.sceneRotation.x * DEG, props.sceneRotation.y * DEG, 0),
);

const cameraRef = ref<PerspectiveCamera | null>(null);
const { onBeforeRender } = useLoop();
onBeforeRender(() => {
  cameraRef.value?.lookAt(0, 0, 0);
});

const lights = computed(() =>
  LIGHT_SETUP.map((l) => {
    const angle = (l.offset + props.lightStep * LIGHT_STEP_DEG) * DEG;
    return {
      id: l.id,
      intensity: l.intensity,
      position: [
        LIGHT_ORBIT_RADIUS * Math.sin(angle),
        LIGHT_HEIGHT,
        LIGHT_ORBIT_RADIUS * Math.cos(angle),
      ] as Vec3,
    };
  }),
);

const vertexShader = `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const fragmentShader = `
  uniform vec3 uColor;
  uniform vec3 uLightPos[2];
  uniform vec3 uLightColor[2];
  uniform float uAmbient;
  uniform float uSpecular;
  uniform float uShininess;
  uniform bool uToon;
  uniform float uBands;
  uniform bool uOutline;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    if (dot(N, V) < 0.0) N = -N;

    vec3 color = uAmbient * uColor;

    for (int i = 0; i < 2; i++) {
      vec3 L = normalize(uLightPos[i] - vWorldPos);
      vec3 H = normalize(L + V);

      float diff = max(dot(N, L), 0.0);
      float spec = diff > 0.0 ? pow(max(dot(N, H), 0.0), uShininess) : 0.0;

      if (uToon) {
        diff = floor(diff * uBands) / uBands;
        spec = step(0.5, spec);
      }

      color += uLightColor[i] * (diff * uColor + uSpecular * spec);
    }

    if (uToon && uOutline && dot(N, V) < 0.3) {
      color *= 0.1;
    }

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const sharedUniforms = {
  uLightPos: { value: [new Vector3(), new Vector3()] },
  uLightColor: { value: [new Vector3(), new Vector3()] },
  uToon: { value: false },
  uBands: { value: 4 },
  uAmbient: { value: 0.15 },
};

const makeMaterial = (
  hex: string,
  specular: number,
  shininess: number,
  outline: boolean,
) =>
  new ShaderMaterial({
    vertexShader,
    fragmentShader,
    side: DoubleSide,
    uniforms: {
      ...sharedUniforms,
      uColor: { value: new Color(hex) },
      uSpecular: { value: specular },
      uShininess: { value: shininess },
      uOutline: { value: outline },
    },
  });

const greenMaterial = makeMaterial("#7CEB3C", 0.7, 40, true);
const redMaterial = makeMaterial("#D8402F", 0.7, 40, true);
const blueMaterial = makeMaterial("#3A2FEF", 0.7, 40, true);
const floorMaterial = makeMaterial("#C8C8C8", 0.0, 1, false);

watchEffect(() => {
  lights.value.forEach((l, i) => {
    // Die Lichter hängen in der rotierten Gruppe, der Shader rechnet aber in
    // Weltkoordinaten -> Lichtposition ebenfalls mitrotieren.
    sharedUniforms.uLightPos.value[i]
      .set(...l.position)
      .applyEuler(sceneEuler.value);
    sharedUniforms.uLightColor.value[i].setScalar(l.intensity);
  });
  sharedUniforms.uToon.value = props.toon;
});

const makeGeometry = (
  pos: number[],
  normals: number[],
  index: number[],
): BufferGeometry => {
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  geo.setAttribute("normal", new BufferAttribute(new Float32Array(normals), 3));
  geo.setIndex(index);
  return geo;
};

const floor = computed(() => {
  const s = FLOOR_SIZE / 2;
  const y = FLOOR_Y;
  return makeGeometry(
    [-s, y, -s, -s, y, s, s, y, s, s, y, -s],
    [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
    [0, 1, 2, 0, 2, 3],
  );
});

const TORUS_U = 64;
const TORUS_V = 32;

const torus = computed(() => {
  const pos: number[] = [];
  const normals: number[] = [];
  const tri: number[] = [];

  for (let i = 0; i < TORUS_U; i++) {
    const u = (i / TORUS_U) * Math.PI * 2;
    for (let j = 0; j < TORUS_V; j++) {
      const v = (j / TORUS_V) * Math.PI * 2;
      const ring = TORUS_R + TORUS_r * Math.cos(v);
      pos.push(ring * Math.cos(u), ring * Math.sin(u), TORUS_r * Math.sin(v));
      normals.push(
        Math.cos(v) * Math.cos(u),
        Math.cos(v) * Math.sin(u),
        Math.sin(v),
      );
    }
  }

  const idx = (i: number, j: number) => (i % TORUS_U) * TORUS_V + (j % TORUS_V);

  for (let i = 0; i < TORUS_U; i++) {
    for (let j = 0; j < TORUS_V; j++) {
      const a = idx(i, j);
      const b = idx(i + 1, j);
      const c = idx(i + 1, j + 1);
      const d = idx(i, j + 1);
      tri.push(a, b, c, a, c, d);
    }
  }

  return makeGeometry(pos, normals, tri);
});

const buildSphere = (radius: number, depthIn: number): BufferGeometry => {
  const depth = Math.min(Math.max(Math.round(depthIn), 0), 6);
  const verts: number[] = [];
  const cache = new Map<string, number>();

  const addVertex = (x: number, y: number, z: number) => {
    const len = Math.hypot(x, y, z);
    verts.push(x / len, y / len, z / len);
    return verts.length / 3 - 1;
  };

  const midpoint = (a: number, b: number) => {
    const key = a < b ? `${a}_${b}` : `${b}_${a}`;
    const hit = cache.get(key);
    if (hit !== undefined) return hit;
    const i = addVertex(
      (verts[a * 3] + verts[b * 3]) / 2,
      (verts[a * 3 + 1] + verts[b * 3 + 1]) / 2,
      (verts[a * 3 + 2] + verts[b * 3 + 2]) / 2,
    );
    cache.set(key, i);
    return i;
  };

  const triangles: number[] = [];
  const subdivide = (a: number, b: number, c: number, d: number) => {
    if (d === 0) {
      triangles.push(a, b, c);
      return;
    }
    const ab = midpoint(a, b);
    const bc = midpoint(b, c);
    const ca = midpoint(c, a);
    subdivide(a, ab, ca, d - 1);
    subdivide(b, bc, ab, d - 1);
    subdivide(c, ca, bc, d - 1);
    subdivide(ab, bc, ca, d - 1);
  };

  addVertex(1, 0, 0);
  addVertex(-1, 0, 0);
  addVertex(0, 1, 0);
  addVertex(0, -1, 0);
  addVertex(0, 0, 1);
  addVertex(0, 0, -1);

  for (let sx = 0; sx < 2; sx++) {
    for (let sy = 0; sy < 2; sy++) {
      for (let sz = 0; sz < 2; sz++) {
        const flipped = (sx + sy + sz) % 2 === 1;
        if (flipped) subdivide(sx, 4 + sz, 2 + sy, depth);
        else subdivide(sx, 2 + sy, 4 + sz, depth);
      }
    }
  }

  const pos = verts.map((v) => v * radius);
  return makeGeometry(pos, verts, triangles);
};

const sphere = computed(() => buildSphere(SPHERE_RADIUS, props.recursionDepth));
</script>
