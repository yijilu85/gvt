<template>
  <TresPerspectiveCamera
    ref="cameraRef"
    :position="camPos"
    :near="clip.near"
    :far="clip.far"
  />

  <TresGroup :rotation="groupRotation">
    <TresGridHelper
      :position="[0, gridY, 0]"
      :args="[GRID_SIZE, 20, gridColor, gridColor]"
    />

    <template v-for="link in chain.links" :key="link.id">
      <TresMesh
        v-if="showFill"
        :geometry="torus.surface"
        :material="fillMaterial"
        :position="link.position"
        :rotation="link.rotation"
      />
      <TresLineSegments
        v-if="showEdges"
        :geometry="torus.lines"
        :material="lineMaterial"
        :position="link.position"
        :rotation="link.rotation"
      />
    </template>

    <TresMesh
      v-if="showFill"
      :geometry="sphere.surface"
      :material="fillMaterial"
      :position="chain.sphere.position"
    />
    <TresLineSegments
      v-if="showEdges"
      :geometry="sphere.lines"
      :material="lineMaterial"
      :position="chain.sphere.position"
    />

    <TresMesh
      v-if="showFill"
      :geometry="cube.surface"
      :material="fillMaterial"
      :position="chain.cube.position"
      :rotation="chain.cube.rotation"
    />
    <TresLineSegments
      v-if="showEdges"
      :geometry="cube.lines"
      :material="lineMaterial"
      :position="chain.cube.position"
      :rotation="chain.cube.rotation"
    />
  </TresGroup>
</template>

<script setup lang="ts">
import {
  BufferAttribute,
  BufferGeometry,
  Euler,
  Matrix4,
  ShaderMaterial,
  Vector3,
  type PerspectiveCamera,
} from "three";
import { computed, ref, watchEffect } from "vue";
import { useLoop } from "@tresjs/core";

const props = withDefaults(
  defineProps<{
    recursionDepth?: number;
    showFill?: boolean;
    showEdges?: boolean;
    size?: number;
    cameraPosition?: { x: number; y: number; z: number };
    sceneRotation?: { x: number; y: number };
  }>(),
  {
    recursionDepth: 4,
    showFill: true,
    showEdges: false,
    size: 4,
    cameraPosition: () => ({ x: 0, y: 0, z: 8 }),
    sceneRotation: () => ({ x: 0, y: 0 }),
  },
);

type Vec3 = [number, number, number];
type Geometries = { surface: BufferGeometry; lines: BufferGeometry };
const DEG = Math.PI / 180;

const unit = computed(() => props.size / 4);

const TORUS_R = 1.0;
const TORUS_r = 0.28;
const LINK_SPACING = 1.6;
const SPHERE_RADIUS = 0.6;
const CUBE_HALF = 0.55;

const CHAIN_DIR = new Vector3(1, 0.15, -0.9).normalize();
const CHAIN_TWIST = 45 * DEG;
const CUBE_ROTATION: Vec3 = [25 * DEG, 35 * DEG, 10 * DEG];

const chain = computed(() => {
  const u = unit.value;
  const a = CHAIN_DIR.clone();

  const n1 = new Vector3().crossVectors(a, new Vector3(0, 1, 0)).normalize();
  const n2 = new Vector3().crossVectors(n1, a).normalize();
  const nA = n1
    .clone()
    .multiplyScalar(Math.cos(CHAIN_TWIST))
    .addScaledVector(n2, Math.sin(CHAIN_TWIST));
  const nB = new Vector3().crossVectors(a, nA).normalize();

  const spacing = LINK_SPACING * TORUS_R * u;

  const links = [-1, 0, 1].map((k, i) => {
    const normal = i % 2 === 0 ? nA : nB;
    const yAxis = new Vector3().crossVectors(normal, a);
    const e = new Euler().setFromRotationMatrix(
      new Matrix4().makeBasis(a, yAxis, normal),
    );
    const center = a.clone().multiplyScalar(k * spacing);
    return {
      id: `glied-${i}`,
      center,
      normal,
      position: center.toArray() as Vec3,
      rotation: [e.x, e.y, e.z] as Vec3,
    };
  });

  const first = links[0];
  const last = links[links.length - 1];

  const spherePos = first.center
    .clone()
    .addScaledVector(a, -(TORUS_R + 0.2) * u)
    .addScaledVector(first.normal, 0.3 * u);

  const cubePos = last.center
    .clone()
    .addScaledVector(a, (TORUS_R + 0.15) * u)
    .addScaledVector(last.normal, -0.25 * u);

  return {
    links,
    sphere: { position: spherePos.toArray() as Vec3, center: spherePos },
    cube: {
      position: cubePos.toArray() as Vec3,
      rotation: CUBE_ROTATION,
      center: cubePos,
    },
  };
});

const cubeCorners = computed(() => {
  const h = CUBE_HALF * unit.value;
  const e = new Euler(...CUBE_ROTATION);
  const out: Vector3[] = [];
  for (const x of [-h, h])
    for (const y of [-h, h])
      for (const z of [-h, h])
        out.push(
          new Vector3(x, y, z).applyEuler(e).add(chain.value.cube.center),
        );
  return out;
});

const extent = computed(() => {
  const u = unit.value;
  const R = TORUS_R * u;
  const r = TORUS_r * u;
  const rs = SPHERE_RADIUS * u;

  let radius = 0;
  let minY = Infinity;

  for (const l of chain.value.links) {
    radius = Math.max(radius, l.center.length() + R + r);
    const ringDrop = R * Math.sqrt(1 - l.normal.y ** 2);
    minY = Math.min(minY, l.center.y - ringDrop - r);
  }

  const sc = chain.value.sphere.center;
  radius = Math.max(radius, sc.length() + rs);
  minY = Math.min(minY, sc.y - rs);

  for (const c of cubeCorners.value) {
    radius = Math.max(radius, c.length());
    minY = Math.min(minY, c.y);
  }

  return { radius, minY };
});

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

const GRID_SIZE = 10;
const gridY = computed(() => extent.value.minY - 0.1 * unit.value);
const gridColor = "#D9D9D9";

const camDist = computed(() => Math.hypot(...camPos.value));

const clip = computed(() => {
  const half = (GRID_SIZE / 2) * unit.value;
  const rb = Math.max(extent.value.radius, Math.hypot(half, gridY.value, half));
  return {
    near: Math.max(0.05, camDist.value - rb),
    far: camDist.value + rb,
  };
});

const range = computed(() => {
  const rb = extent.value.radius;
  return {
    near: Math.max(clip.value.near, camDist.value - rb),
    far: camDist.value + rb,
  };
});

const cameraRef = ref<PerspectiveCamera | null>(null);
const { onBeforeRender } = useLoop();
onBeforeRender(() => {
  const cam = cameraRef.value;
  if (!cam) return;
  cam.rotation.set(0, 0, 0);
  if (cam.near !== clip.value.near || cam.far !== clip.value.far) {
    cam.near = clip.value.near;
    cam.far = clip.value.far;
    cam.updateProjectionMatrix();
  }
});

const vertexShader = `
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uNear;
  uniform float uFar;
  uniform float uRangeNear;
  uniform float uRangeFar;
  uniform float uShade;

  void main() {
    float z = gl_FragCoord.z;
    float ndc = z * 2.0 - 1.0;
    float viewZ = (2.0 * uNear * uFar) / (uFar + uNear - ndc * (uFar - uNear));
    float d = clamp((viewZ - uRangeNear) / (uRangeFar - uRangeNear), 0.0, 1.0);

    gl_FragColor = vec4(vec3(d * uShade), 1.0);
  }
`;

const makeDepthMaterial = (shade: number, polygonOffset: boolean) =>
  new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uNear: { value: 1 },
      uFar: { value: 10 },
      uRangeNear: { value: 1 },
      uRangeFar: { value: 10 },
      uShade: { value: shade },
    },
    polygonOffset,
    polygonOffsetFactor: polygonOffset ? 1 : 0,
    polygonOffsetUnits: polygonOffset ? 1 : 0,
  });

const fillMaterial = makeDepthMaterial(1.0, true);
const lineMaterial = makeDepthMaterial(0.7, false);

watchEffect(() => {
  for (const m of [fillMaterial, lineMaterial]) {
    m.uniforms.uNear.value = clip.value.near;
    m.uniforms.uFar.value = clip.value.far;
    m.uniforms.uRangeNear.value = range.value.near;
    m.uniforms.uRangeFar.value = range.value.far;
  }
});

const makeGeometries = (
  pos: number[],
  triangles: number[],
  lineIdx: number[],
): Geometries => {
  const position = new BufferAttribute(new Float32Array(pos), 3);

  const surface = new BufferGeometry();
  surface.setAttribute("position", position);
  surface.setIndex(triangles);

  const lines = new BufferGeometry();
  lines.setAttribute("position", position);
  lines.setIndex(lineIdx);

  return { surface, lines };
};

const TORUS_U = 64;
const TORUS_V = 24;

const torus = computed<Geometries>(() => {
  const R = TORUS_R * unit.value;
  const r = TORUS_r * unit.value;
  const pos: number[] = [];
  const tri: number[] = [];
  const lineIdx: number[] = [];

  for (let i = 0; i < TORUS_U; i++) {
    const u = (i / TORUS_U) * Math.PI * 2;
    for (let j = 0; j < TORUS_V; j++) {
      const v = (j / TORUS_V) * Math.PI * 2;
      const ring = R + r * Math.cos(v);
      pos.push(ring * Math.cos(u), ring * Math.sin(u), r * Math.sin(v));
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
      lineIdx.push(a, b, a, d);
    }
  }

  return makeGeometries(pos, tri, lineIdx);
});

const buildSphere = (radius: number, depthIn: number): Geometries => {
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

  const edges = new Set<string>();
  const lineIdx: number[] = [];
  for (let i = 0; i < triangles.length; i += 3) {
    for (let e = 0; e < 3; e++) {
      const a = triangles[i + e];
      const b = triangles[i + ((e + 1) % 3)];
      const key = a < b ? `${a}_${b}` : `${b}_${a}`;
      if (!edges.has(key)) {
        edges.add(key);
        lineIdx.push(a, b);
      }
    }
  }

  const pos = verts.map((v) => v * radius);
  return makeGeometries(pos, triangles, lineIdx);
};

const sphere = computed<Geometries>(() =>
  buildSphere(SPHERE_RADIUS * unit.value, props.recursionDepth),
);

const cube = computed<Geometries>(() => {
  const h = CUBE_HALF * unit.value;
  const pos: number[] = [];
  for (let x = 0; x < 2; x++)
    for (let y = 0; y < 2; y++)
      for (let z = 0; z < 2; z++) pos.push(x ? h : -h, y ? h : -h, z ? h : -h);

  const tri = [
    0, 1, 3, 0, 3, 2, 4, 6, 7, 4, 7, 5, 0, 4, 5, 0, 5, 1, 2, 3, 7, 2, 7, 6, 0,
    2, 6, 0, 6, 4, 1, 5, 7, 1, 7, 3,
  ];

  const lineIdx = [
    0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7,
  ];

  return makeGeometries(pos, tri, lineIdx);
});
</script>
