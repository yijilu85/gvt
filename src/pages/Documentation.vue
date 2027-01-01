<template>
  <div class="documentation-view">
    <article class="mb-8">
      <h2 class="text-2xl font-bold mb-4">
        Graphical Visualisation Technologies EA 9: Torus Textur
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
        <li>
          Image Library:
          <a
            href="https://unsplash.com/de/"
            target="_blank"
            class="text-primary underline"
            >Unsplash</a
          >
        </li>
      </ul>
      <p>
        Die Webanwendung wurde mit einer simplen Vue-JS Single Page Application
        realisiert.
      </p>
      Bildquelle: Für die Bildtextur wurde ein
      <a
        href="https://unsplash.com/de/fotos/kopfsteinpflaster-mit-kreisformigem-muster-BOiVDnMypDM"
        target="_blank"
        class="text-primary underline"
        >Kopfsteinpflasterbild von Unsplash</a
      >
      verwendet.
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
      <p>
        Die Anwendung besteht aus zwei Komponenten:
        <code>TorusTexture.vue</code> verwaltet Steuerung und Bedienelemente,
        <code>ShapeTorusTexture.vue</code> erzeugt den Torus und rendert ihn.
      </p>

      <h3 class="text-xl font-bold mb-2 mt-8">Kamerasteuerung</h3>
      <p>
        In <code>TorusTexture.vue</code> werden die beiden Objekte
        <code>cameraPosition</code> (x, y, z) und <code>sceneRotation</code>
        (x, y, in Grad) über die Tastatur verändert. Die Kamera wird dabei nur
        verschoben, die Szene selbst wird über die Pfeiltasten gedreht.
      </p>
      <pre
        class="doc-code-block"
      ><strong>Kamerasteuerung</strong>{{ cameraControl }}</pre>
      <p>
        Die Render-Komponente erhält nur die berechneten Werte als Props. Die
        Kamera wird an <code>cameraPosition</code> gesetzt, ihre Blickrichtung
        bleibt dabei stets parallel zur negativen Z-Achse. Die Rotation wird auf
        eine <code>TresGroup</code> angewendet, die den Torus enthält.
      </p>
      <pre
        class="doc-code-block"
      ><strong>Übergabe an die Render-Komponente</strong>{{ cameraPos }}</pre>

      <h3 class="text-xl font-bold mb-2 mt-8">
        Torus-Geometrie mit Texturkoordinaten
      </h3>
      <p>
        Der Torus wird über seine Parameterdarstellung erzeugt. Der Winkel
        <code>u</code> läuft um den großen Ring (Radius <code>R</code>), der
        Winkel <code>v</code> um das Rohr (Radius <code>r</code>):
      </p>
      <pre class="doc-code-block">
x = (R + r·cos v) · cos u
y = (R + r·cos v) · sin u
z = r · sin v</pre
      >
      <p>
        Pro Vertex werden neben der Position auch die Normale und die
        <strong>Texturkoordinate (u, v)</strong> gespeichert. Die
        Texturkoordinaten ergeben sich direkt aus den normierten Laufindizes
        <code>s = i / U</code> und <code>t = j / V</code> und liegen damit im
        Bereich 0 bis 1.
      </p>
      <p>
        Damit die Textur an der Naht des Torus nicht springt, wird das Gitter
        mit <code>(U + 1) × (V + 1)</code> Vertices aufgebaut: Die erste und
        letzte Spalte bzw. Zeile liegen an derselben Position, haben aber die
        Texturkoordinaten 0 bzw. 1. Ohne diese doppelten Vertices würde die
        letzte Dreiecksreihe von u = 0,98 zurück auf u = 0 interpolieren.
      </p>
      <pre
        class="doc-code-block"
      ><strong>Generierung des Torus</strong>{{ torusGeometry }}</pre>

      <h3 class="text-xl font-bold mb-2 mt-8">Bildtextur laden</h3>
      <p>
        Das Bild wird von Vite als Asset importiert von Three.js asynchron
        geladen sowie anschließend als Uniform an den Shader als Textur
        übergeben:
      </p>
      <ul>
        <li>
          <code>RepeatWrapping</code>: Texturkoordinaten außerhalb von 0 bis 1
          wiederholen das Bild. Das Bild wird dadurch dreimal um den Ring gelegt
          (<code>uRepeat = (3, 1)</code>), damit es nicht zu stark in die Länge
          gezogen wird, da der Ring etwa dreimal so lang ist wie der Rohrumfang.
        </li>
      </ul>
      <pre
        class="doc-code-block"
      ><strong>Laden der Bildtextur</strong>{{ textureLoading }}</pre>

      <h3 class="text-xl font-bold mb-2 mt-8">Shader</h3>
      <p>
        Für den Torus wird ein eigenes <code>ShaderMaterial</code> verwendet.
        Der <strong>Vertex-Shader</strong> berechnet die Bildschirmposition
        jedes Vertex und reicht die Texturkoordinate (<code>vUv</code>) und die
        Normale in Weltkoordinaten an den Fragment-Shader weiter.
      </p>
      <p>
        Der <strong>Fragment-Shader</strong> bestimmt pro Fragment die
        Grundfarbe: entweder durch Abtasten der Bildtextur mit
        <code>texture2D(uTexture, vUv * uRepeat)</code> oder durch die
        prozedurale Funktion. Anschließend wird eine einfache diffuse
        Beleuchtung (Lambert) mit einer festen Lichtrichtung und einem
        Umgebungsanteil von 35 % angewendet, damit die Form des Torus erkennbar
        bleibt.
      </p>
      <pre
        class="doc-code-block"
      ><strong>Vertex-Shader und Fragment-Shader</strong>{{ shader }}</pre>

      <h3 class="text-xl font-bold mb-2 mt-8">
        Erweiterung: Prozedurale Textur
      </h3>
      <p>
        Die prozedurale Textur wird ohne Bilddatei vollständig im
        Fragment-Shader aus den Texturkoordinaten berechnet. Sie besteht aus
        drei Ebenen:
      </p>
      <ol>
        <li>
          <strong>Spiralstreifen:</strong>
          <code>sin((u · 18 + v · 3) · 2π)</code> ergibt Streifen, die schräg um
          das Rohr laufen. <code>smoothstep</code> macht daraus zwei
          Farbbereiche mit weicher Kante.
        </li>
        <li>
          <strong>Farbverlauf:</strong> Die warme Streifenfarbe wechselt entlang
          <code>v</code> von Orange zu Rot.
        </li>
        <li>
          <strong>Punktraster:</strong> <code>fract(uv · (36, 12))</code>
          teilt die Oberfläche in Zellen, in deren Mitte jeweils ein Punkt
          gezeichnet wird. Das Verhältnis 36 : 12 entspricht etwa dem Verhältnis
          von Ring- zu Rohrumfang, damit die Punkte rund bleiben.
        </li>
      </ol>
      <p>
        Alle Frequenzen sind ganzzahlige Vielfache. Dadurch hat das Muster bei u
        = 0 und u = 1 bzw. v = 0 und v = 1 denselben Wert, und an der Naht
        entsteht kein sichtbarer Bruch.
      </p>

      <h3 class="text-xl font-bold mb-2 mt-8">Umschalten der Texturen</h3>
      <p>
        Die Auswahl erfolgt über eine <code>v-btn-toggle</code> in
        <code>TorusTexture.vue</code>. Der Zustand wird als Prop
        <code>procedural</code> übergeben und per <code>watchEffect</code> in
        das Uniform <code>uProcedural</code> geschrieben. Der Shader wechselt
        dadurch ohne Neuaufbau von Geometrie oder Material zwischen beiden
        Texturen.
      </p>
      <pre class="doc-code-block"><strong>Umschalter</strong>{{ toggle }}</pre>
    </article>

    <article class="mt-8">
      <h2 class="text-2xl font-bold mb-4">Quellen</h2>
      <ul>
        <li>Bildtextur: <em>[Quelle und Lizenz des Bildes ergänzen]</em></li>
        <li>
          <a
            href="https://threejs.org/docs/#api/en/loaders/TextureLoader"
            target="_blank"
            class="text-primary underline"
            >Three.js Dokumentation: TextureLoader</a
          >
        </li>
        <li>
          <a
            href="https://threejs.org/docs/#api/en/materials/ShaderMaterial"
            target="_blank"
            class="text-primary underline"
            >Three.js Dokumentation: ShaderMaterial</a
          >
        </li>
        <li>
          <a
            href="https://thebookofshaders.com/"
            target="_blank"
            class="text-primary underline"
            >The Book of Shaders</a
          >
          (Grundlagen prozeduraler Muster mit <code>fract</code>,
          <code>smoothstep</code> und <code>sin</code>)
        </li>
      </ul>
    </article>
  </div>
</template>

<script lang="ts" setup>
const cameraControl = `
const camX = ref(0);
const camY = ref(0);
const camZ = ref(9);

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

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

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
  rotX.value = (rotX.value + ANGLE_STEP) % 360;
};
const rotateSceneDown = () => {
  rotX.value = (rotX.value - ANGLE_STEP + 360) % 360;
};`;

const cameraPos = `
<ShapeTorusTexture
  :showFill="showFill"
  :showEdges="showEdges"
  :cameraPosition="cameraPosition"
  :sceneRotation="sceneRotation"
  :procedural="procedural"
/>

const camPos = computed(() => [
  props.cameraPosition.x,
  props.cameraPosition.y,
  props.cameraPosition.z,
]);

const groupRotation = computed(() => [
  props.sceneRotation.x * DEG,
  props.sceneRotation.y * DEG,
  0,
]);

onBeforeRender(() => {
  cameraRef.value?.rotation.set(0, 0, 0);
});`;

const torusGeometry = `
const TORUS_R = 1.6;
const TORUS_r = 0.6;
const TORUS_U = 96;
const TORUS_V = 48;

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
  }
}

const surface = new BufferGeometry();
surface.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
surface.setAttribute("normal", new BufferAttribute(new Float32Array(normals), 3));
surface.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2));
surface.setIndex(tri);`;

const textureLoading = `
import torusImageUrl from "@/assets/torus-texture/texture.jpg";

const texture = new TextureLoader().load(torusImageUrl, (tex) => {
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.needsUpdate = true;
  torusMaterial.uniforms.uTexture.value = tex;
  torusMaterial.uniforms.uHasTexture.value = true;
});

onUnmounted(() => {
  texture.dispose();
  torusMaterial.dispose();
});`;

const shader = `
const vertexShader = \`
  varying vec2 vUv;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
\`;

const fragmentShader = \`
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
    vec3 warm = mix(vec3(0.98, 0.62, 0.20), vec3(0.93, 0.30, 0.35), uv.y);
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
\`;`;

const toggle = `
<v-btn-toggle v-model="textureMode" mandatory color="primary" variant="outlined" divided>
  <v-btn value="image">Bildtextur</v-btn>
  <v-btn value="procedural">Prozedurale Textur</v-btn>
</v-btn-toggle>

const textureMode = ref<"image" | "procedural">("image");
const procedural = computed(() => textureMode.value === "procedural");

watchEffect(() => {
  torusMaterial.uniforms.uProcedural.value = props.procedural;
});`;
</script>

<style scoped>
p {
  margin-bottom: 1em;
}
code {
  color: #322e94;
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
  .doc-table th,
  .doc-table td {
    border-color: rgba(255, 255, 255, 0.15);
  }
}
</style>
