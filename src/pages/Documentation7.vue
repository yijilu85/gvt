<template>
  <div class="documentation-view">
    <article class="mb-8">
      <h2 class="text-2xl font-bold mb-4">
        Graphical Visualisation Technologies EA 7: Z-Buffer Visualisierung
      </h2>
      <p>Yi-Ji Lu<br />BHT Berlin<br />Matrikelnummer: 929655</p>
    </article>
    <article class="mb-8">
      <h2 class="text-2xl font-bold mb-4">Tech Stack</h2>
      <ul>
        <li>
          Frontend Framework:
          <a
            href="https://vuejs.org/"
            target="_blank"
            class="text-primary underline"
            >Vue.js</a
          >
        </li>
        <li>
          Build Tool
          <a
            href="https://vite.dev/"
            target="_blank"
            class="text-primary underline"
            >Vite</a
          >
        </li>
        <li>
          Frontend UI Library:
          <a
            href="https://vuetifyjs.com/en/introduction/why-vuetify/"
            target="_blank"
            class="text-primary underline"
            >Vuetify</a
          >
        </li>
        <li>
          WebGL Engine
          <a
            href="https://threejs.org/"
            target="_blank"
            class="text-primary underline"
            >Three.js</a
          >
        </li>
        <li>
          Vue3 Three.js Wrapper
          <a
            href="https://tresjs.org/"
            target="_blank"
            class="text-primary underline"
            >Tres.js</a
          >
        </li>
        <li>
          Hosting, Deployment und CI/CD:
          <a
            href="https://github.com/"
            target="_blank"
            class="text-primary underline"
            >Github Pages/Github Actions</a
          >
        </li>
      </ul>
      <p>
        Die Webanwendung wurde mit einer simplen Vue-JS Single Page Application
        realisiert.
      </p>
      <p>
        Als WebGL Engine wurde die Three.js Library verwendet. Tres.js ist ein
        Open-Source Wrapper, das Three.js Funktionalität als Vue-Komponenten
        bereitstellt.
      </p>
      <p>
        Das Hosting und Deployment erfolgt über Github Pages, die CI/CD-Pipeline
        wird mit Github Actions umgesetzt.
      </p>
      <p>
        Zur Konsultation und Hilfe beim Übersetzen der Formeln wurde
        <a
          href="https://claude.ai/"
          target="_blank"
          class="text-primary underline"
          >Claude AI</a
        >
        als KI Tool eingesetzt.
      </p>
    </article>
    <article>
      <h2 class="text-2xl font-bold mb-4">Implementation</h2>
      <h3 class="text-xl font-bold mb-2 mt-8">Kamerasteuerung</h3>
      <p>
        Die Kamerasteuerung erfolgt maßgeblich in der Komponente
        <code>CameraZBuffer.vue</code>. Hierfür werden zwei Objekte
        <code>cameraPosition</code> (mit x,y,z) und
        <code>sceneRotation</code> (mit x,y) manipuliert.
      </p>
      <pre class="doc-code-block"><strong>Kamerasteuerung</strong>
        {{ cameraControl }}
      </pre>
      <p>
        Die Rendering-Komponente erhält immer nur die berechneten Koordinaten
        und positioniert die Kamera dort. Die Blickrichtung bleibt dabei stets
        parallel zur Z-Achse, sodass die Kamera beim Bewegen verschoben, aber
        nicht gedreht wird.
      </p>
      <pre class="doc-code-block"><strong>Übergabe an Render-Komponente</strong>
        {{ cameraPos }}
      </pre>
      <h3 class="text-xl font-bold mb-2 mt-8">Szenengenerierung</h3>
      <p>
        Die zentrale Komponente <code>ShapesForZBuffer.vue</code> ist für die
        Objektgenerierung und das Rendering der Szene zuständig. Es werden eine
        Kugel, drei Tori und ein Würfel hintereinander mit festen Positionen
        generiert.
      </p>
      <pre class="doc-code-block"><strong>Generierung von Formen</strong>
       {{ buildShapes }}
      </pre>
      <h3 class="text-xl font-bold mb-2 mt-8">Rendering</h3>
      <p>
        Die Komponente erhält die Kamera-Position und Rotationsinformationen als
        Parameter und rendert mithilfe der Vertex-Shader und Fragment-Shader die
        Szene am Ursprung im Bildzentrum. Die Shader werden als Code-Snippets
        deklariert und an die GPU zur Asuführung übergeben.
      </p>
      <pre
        class="doc-code-block"
      ><strong>Vertex-Shader und Fragment-Shader</strong>
       {{ shader }}
      </pre>
      <p>
        Der Vertex-Shader rechnet jeden Vertex der Geometrie-Formen auf eine
        Bildschirmposition um. Der Fragment-Shader liest pro Pixel den Z-Wert,
        und rechnet ihn in den echten Abstand zur Kamera um. Die Entfernung wird
        auf einen Wert zwischen 0 und 1 normalisiert und darüber in einen
        Grauwert umgerechnet.
      </p>
      <p>
        In der Funktion <code>makeDepthMaterial</code> wird mithilfe der Shader
        das Material für Flächen und Wireframes generiert. Ihre relative
        Position zur Kamera bewirkt sodann, dass bei Szenenrotation, die
        Graustufen immer wieder neu berechnet werden.
      </p>
      <pre class="doc-code-block"><strong>Material</strong>
       {{ material }}
      </pre>
    </article>
  </div>
</template>

<script lang="ts" setup>
const cameraControl = `
const camX = ref(0);
const camY = ref(0);
const camZ = ref(8);

const rotX = ref(0);
const rotY = ref(0);

const MOVE_STEP = 0.5;
const ANGLE_STEP = 5;
const RADIUS_STEP = 1;

const cameraPosition = computed(() => ({
  x: camX.value,
  y: camY.value,
  z: camZ.value,
}));

const sceneRotation = computed(() => ({
  x: rotX.value,
  y: rotY.value,
}));

const moveCameraLeft = () => {
  camX.value = clamp(camX.value - MOVE_STEP, -5, 5);
};
const moveCameraRight = () => {
  camX.value = clamp(camX.value + MOVE_STEP, -5, 5);
};
const moveCameraUp = () => {
  camY.value = clamp(camY.value + MOVE_STEP, -5, 5);
};
const moveCameraDown = () => {
  camY.value = clamp(camY.value - MOVE_STEP, -5, 5);
};
const moveCameraAway = () => {
  camZ.value = clamp(camZ.value + RADIUS_STEP, 4, 30);
};
const moveCameraCloser = () => {
  camZ.value = clamp(camZ.value - RADIUS_STEP, 4, 30);
};

const rotateSceneLeft = () => {
  rotY.value = (rotY.value - ANGLE_STEP + 360) % 360;
};
const rotateSceneRight = () => {
  rotY.value = (rotY.value + ANGLE_STEP) % 360;
};
const rotateSceneUp = () => {
  rotX.value = (rotX.value - ANGLE_STEP + 360) % 360;
};
const rotateSceneDown = () => {
  rotX.value = (rotX.value + ANGLE_STEP) % 360;
};
`;

const shader = `
const vertexShader = '
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
';

const fragmentShader = '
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
  }';`;

const material = `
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
});`;

const cameraPos = `
    <ShapesForZBuffer
      :recursionDepth="recursionDepth"
      :showFill="showFill"
      :showEdges="showEdges"
      :cameraPosition="cameraPosition"
      :sceneRotation="sceneRotation"
    />`;

const buildShapes = `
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
    const key = a < b ? '{a}_{b}'' : '{b}_{a}'';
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
      const key = a < b ? '{a}_{b}' : '{b}_{a}';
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
});`;
</script>

<style scoped>
p {
  margin-bottom: 1em;
}

code {
  color: #322e94;
}

.quote {
  font-style: italic;
  font-weight: 600;
}
.documentation-view {
  width: 100%;
  min-width: 0;
}

.doc-code-block {
  display: block;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  overflow-x: auto;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: break-word;
  background: #f1f6ff;
  color: inherit;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 10px;
  padding: 0.9rem;
  margin: 1rem 0;
}

@media (max-width: 640px) {
  .doc-code-block {
    padding: 0.7rem;
    font-size: 0.75rem;
  }
}

@media (prefers-color-scheme: dark) {
  .doc-code-block {
    background: #2e2e2e;
  }
  code {
    color: #85bced;
  }
}
</style>
