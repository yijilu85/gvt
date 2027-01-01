<template>
  <TresPerspectiveCamera ref="cameraRef" :position="camPos" :fov="45" />

  <TresGroup :rotation="groupRotation">
    <TresMesh
      v-if="showFill"
      :geometry="torus.surface"
      :material="torusMaterial"
      :rotation="TORUS_ROTATION"
    />
  </TresGroup>
</template>

<script setup lang="ts">
import {
  BufferAttribute,
  BufferGeometry,
  RepeatWrapping,
  SRGBColorSpace,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  Vector3,
  type PerspectiveCamera,
  type Texture,
} from "three";
import { computed, onUnmounted, ref, watchEffect } from "vue";
import { useLoop } from "@tresjs/core";
import torusImageUrl from "@/assets/torus-texture/texture.jpg";

const props = withDefaults(
  defineProps<{
    showFill?: boolean;
    showEdges?: boolean;
    cameraPosition?: { x: number; y: number; z: number };
    sceneRotation?: { x: number; y: number };
    procedural?: boolean;
  }>(),
  {
    showFill: true,
    showEdges: false,
    cameraPosition: () => ({ x: 0, y: 0, z: 8 }),
    sceneRotation: () => ({ x: 0, y: 0 }),
    procedural: false,
  },
);

type Vec3 = [number, number, number];
const DEG = Math.PI / 180;

const TORUS_R = 1.6;
const TORUS_r = 0.6;
const TORUS_U = 96;
const TORUS_V = 48;
const TORUS_ROTATION: Vec3 = [-35 * DEG, 0, 0];

const IMAGE_REPEAT = new Vector2(3, 1);

const camPos = computed<Vec3>(() => [
  props.cameraPosition.x,
  props.cameraPosition.y,
  props.cameraPosition.z,
]);

const groupRotation = computed<Vec3>(() => [
  props.sceneRotation.x * DEG,
  props.sceneRotation.y * DEG,
  0,
]);

const cameraRef = ref<PerspectiveCamera | null>(null);
const { onBeforeRender } = useLoop();
onBeforeRender(() => {
  cameraRef.value?.rotation.set(0, 0, 0);
});

const vertexShader = `
  varying vec2 vUv;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform sampler2D uTexture;
  uniform bool uHasTexture;
  uniform vec2 uRepeat;
  uniform bool uProcedural;
  uniform vec3 uLightDir;

  varying vec2 vUv;
  varying vec3 vWorldNormal;

  vec3 proceduralTexture(vec2 uv) {
    float spiral = sin((uv.x * 18.0 + uv.y * 3.0) * 6.2831853);
    float band = smoothstep(-0.15, 0.15, spiral);
    float gradient = 0.5 - 0.5 * cos(uv.y * 6.2831853);
    vec3 warm = mix(vec3(0.98, 0.62, 0.20), vec3(0.93, 0.30, 0.35), gradient);
    vec3 cool = vec3(0.12, 0.20, 0.50);
    vec3 color = mix(warm, cool, band);

    vec2 cell = fract(uv * vec2(36.0, 12.0)) - 0.5;
    float dots = 1.0 - smoothstep(0.17, 0.21, length(cell));
    return mix(color, vec3(1.0, 0.97, 0.88), dots * 0.9);
  }

  void main() {
    vec3 base;
    if (uProcedural) {
      base = proceduralTexture(vUv);
    } else if (uHasTexture) {
      base = texture2D(uTexture, vUv * uRepeat).rgb;
    } else {
      base = vec3(0.8);
    }

    vec3 N = normalize(vWorldNormal);
    if (!gl_FrontFacing) N = -N;
    float diffuse = max(dot(N, normalize(uLightDir)), 0.0);
    vec3 color = base * (0.35 + 0.65 * diffuse);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const torusMaterial = new ShaderMaterial({
  vertexShader,
  fragmentShader,
  uniforms: {
    uTexture: { value: null as Texture | null },
    uHasTexture: { value: false },
    uRepeat: { value: IMAGE_REPEAT },
    uProcedural: { value: false },
    uLightDir: { value: new Vector3(0.4, 0.8, 0.6) },
  },
});

const texture = new TextureLoader().load(torusImageUrl, (tex) => {
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.needsUpdate = true;
  torusMaterial.uniforms.uTexture.value = tex;
  torusMaterial.uniforms.uHasTexture.value = true;
});

watchEffect(() => {
  torusMaterial.uniforms.uProcedural.value = props.procedural;
});

onUnmounted(() => {
  texture.dispose();
  torusMaterial.dispose();
});

const torus = computed(() => {
  const pos: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const tri: number[] = [];
  const lineIdx: number[] = [];

  for (let i = 0; i <= TORUS_U; i++) {
    const s = i / TORUS_U;
    const u = s * Math.PI * 2;
    for (let j = 0; j <= TORUS_V; j++) {
      const t = j / TORUS_V;
      const v = t * Math.PI * 2;
      const ring = TORUS_R + TORUS_r * Math.cos(v);
      pos.push(ring * Math.cos(u), ring * Math.sin(u), TORUS_r * Math.sin(v));
      normals.push(
        Math.cos(v) * Math.cos(u),
        Math.cos(v) * Math.sin(u),
        Math.sin(v),
      );
      uvs.push(s, t);
    }
  }

  const idx = (i: number, j: number) => i * (TORUS_V + 1) + j;

  for (let i = 0; i < TORUS_U; i++) {
    for (let j = 0; j < TORUS_V; j++) {
      const a = idx(i, j);
      const b = idx(i + 1, j);
      const c = idx(i + 1, j + 1);
      const d = idx(i, j + 1);
      tri.push(a, b, c, a, c, d);
      lineIdx.push(a, b, a, d);
    }
  }

  const position = new BufferAttribute(new Float32Array(pos), 3);

  const surface = new BufferGeometry();
  surface.setAttribute("position", position);
  surface.setAttribute(
    "normal",
    new BufferAttribute(new Float32Array(normals), 3),
  );
  surface.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2));
  surface.setIndex(tri);

  const lines = new BufferGeometry();
  lines.setAttribute("position", position);
  lines.setIndex(lineIdx);

  return { surface, lines };
});
</script>
