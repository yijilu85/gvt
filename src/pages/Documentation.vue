<template>
  <div class="documentation-view">
    <article class="mb-8">
      <h2 class="text-2xl font-bold mb-4">
        Graphical Visualisation Technologies EA 8: Lichter auf einer Kreisbahn
        mit Toon Shading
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
      <h3 class="text-xl font-bold mb-2 mt-8">Steuerung</h3>
      <p>
        Die gesamte Interaktion liegt in der Komponente
        <code>CameraToonShader.vue</code>. Sie hält den Zustand der Szene und
        reicht ihn als Props an die Render-Komponente weiter.
      </p>
      <p>
        Für die Lichter wird lediglich ein Zähler <code>lightStep</code>
        hoch- bzw. heruntergezählt, für den Toon-Shader ein Boolean
        <code>toon</code> umgeschaltet. Die Szene startet mit einem schrägen
        Blick von oben links.
      </p>
      <pre class="doc-code-block"><strong>Steuerung</strong>
        {{ controls }}
      </pre>
      <pre class="doc-code-block"><strong>Übergabe an Render-Komponente</strong>
        {{ propsPassing }}
      </pre>
      <h3 class="text-xl font-bold mb-2 mt-8">Szenengenerierung</h3>
      <p>
        Die Komponente <code>ShapesToonShader.vue</code> erzeugt die Szene:
        einen Boden, eine grüne und eine blaue Kugel sowie einen roten Torus.
        Für die Beleuchtung bekommt jeder Vertex zusätzlich eine Normale. Bei
        der Kugel entspricht sie dem normierten Ortsvektor, beim Torus der
        Richtung vom Ring-Mittelpunkt zum Vertex.
      </p>
      <p>
        Boden, Objekte und Lichtkugeln liegen gemeinsam in einer
        <code>TresGroup</code>, die mit der Szenenrotation gedreht wird. Die
        Kamera schaut über <code>lookAt(0, 0, 0)</code> immer auf den Ursprung.
      </p>
      <pre class="doc-code-block"><strong>Geometrie mit Normalen</strong>
        {{ geometry }}
      </pre>
      <h3 class="text-xl font-bold mb-2 mt-8">Lichter auf der Kreisbahn</h3>
      <p>
        Die Szene enthält zwei Punktlichter, die um 180° versetzt auf einem
        Kreis mit Radius um die Objekte laufen. Aus dem Zähler
        <code>lightStep</code> wird pro Licht der Winkel berechnet: Startwinkel
        plus <code>lightStep · 10°</code>. Beide Lichter bewegen sich
        gleichzeitig unabhängig von der Kamera. Da der Shader in Weltkoordinaten
        rechnet, die Lichtkugeln aber in der rotierten Gruppe liegen, werden die
        Positionen für den Shader mit derselben Rotation transformiert.
      </p>
      <pre class="doc-code-block"><strong>Lichtpositionen</strong>
        {{ lights }}
      </pre>
      <h3 class="text-xl font-bold mb-2 mt-8">Beleuchtungsmodell</h3>
      <p>
        Der Vertex-Shader gibt Weltposition und Weltnormale jedes Vertex an den
        Fragment-Shader weiter. Dort wird pro Pixel der Ambient-Anteil, für
        jedes Licht der diffuse Anteil und der spekulare Anteil berechnet. Die
        Beiträge beider Lichter werden aufaddiert, gewichtet mit ihrer
        Intensität.
      </p>
      <pre
        class="doc-code-block"
      ><strong>Vertex-Shader und Fragment-Shader</strong>
       {{ shader }}
      </pre>
      <h3 class="text-xl font-bold mb-2 mt-8">Toon Shading</h3>
      <p>
        Mit Toon Shading wird der Lichtstil geändert. Statt weicher
        Helligkeitsverläufe gibt es nur wenige harte Farbstufen und dunkle
        Konturen. Umgesetzt wird es im Fragment-Shader und ist über
        <code>uToon</code> togglebar:
      </p>

      <h3 class="text-xl font-bold mb-2 mt-8">Material</h3>
      <p>
        In der Funktion <code>makeMaterial</code> wird mit den Shadern pro
        Objekt ein <code>ShaderMaterial</code> mit eigener Farbe und eigenen
        Glanzparametern erzeugt. Lichtpositionen, Lichtintensitäten und der
        Toon-Schalter liegen hier vor. Ein <code>watchEffect</code> aktualisiert
        sie bei jeder Änderung von <code>lightStep</code>,
        <code>toon</code> oder der Szenenrotation, und alle Materialien
        übernehmen die neuen Werte sofort.
      </p>
      <pre class="doc-code-block"><strong>Material</strong>
       {{ material }}
      </pre>
    </article>
  </div>
</template>

<script lang="ts" setup>
const controls = `
const lightStep = ref(0);
const toon = ref(false);

const camZ = ref(13);
const rotX = ref(30);
const rotY = ref(35);

const ANGLE_STEP = 5;
const RADIUS_STEP = 1;

whenever(ArrowUp, () => rotateSceneUp());
whenever(ArrowDown, () => rotateSceneDown());
whenever(ArrowLeft, () => rotateSceneLeft());
whenever(ArrowRight, () => rotateSceneRight());

onKeyStroke(["n", "N"], (e) => {
  if (e.shiftKey) moveCameraAway();
  else moveCameraCloser();
});

onKeyStroke(["l", "L"], () => {
  lightStep.value++;
});
onKeyStroke(["i", "I"], () => {
  lightStep.value--;
});
onKeyStroke(["t", "T"], (e) => {
  if (e.repeat) return;
  toon.value = !toon.value;
});`;

const propsPassing = `
    <ShapesToonShader
      :recursionDepth="recursionDepth"
      :cameraPosition="cameraPosition"
      :sceneRotation="sceneRotation"
      :lightStep="lightStep"
      :toon="toon"
    />`;

const geometry = `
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

// Torus: Position und Normale pro Vertex
const ring = TORUS_R + TORUS_r * Math.cos(v);
pos.push(ring * Math.cos(u), ring * Math.sin(u), TORUS_r * Math.sin(v));
normals.push(
  Math.cos(v) * Math.cos(u),
  Math.cos(v) * Math.sin(u),
  Math.sin(v),
);

// Kugel: Normale = normierter Ortsvektor
const pos = verts.map((v) => v * radius);
return makeGeometry(pos, verts, triangles);`;

const lights = `
const LIGHT_ORBIT_RADIUS = 5;
const LIGHT_HEIGHT = TORUS_POS[1];
const LIGHT_STEP_DEG = 10;
const LIGHT_SETUP = [
  { id: "licht-1", offset: 45, intensity: 0.9 },
  { id: "licht-2", offset: 225, intensity: 0.5 },
];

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
      ],
    };
  }),
);`;

const shader = `
const vertexShader = '
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
';

const fragmentShader = '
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
  }
';`;

const material = `
const sharedUniforms = {
  uLightPos: { value: [new Vector3(), new Vector3()] },
  uLightColor: { value: [new Vector3(), new Vector3()] },
  uToon: { value: false },
  uBands: { value: 4 },
  uAmbient: { value: 0.15 },
};

const makeMaterial = (hex: string, specular: number, shininess: number, outline: boolean) =>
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
    sharedUniforms.uLightPos.value[i]
      .set(...l.position)
      .applyEuler(sceneEuler.value);
    sharedUniforms.uLightColor.value[i].setScalar(l.intensity);
  });
  sharedUniforms.uToon.value = props.toon;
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
