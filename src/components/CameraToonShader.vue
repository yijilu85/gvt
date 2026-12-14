<template>
  <TresCanvas class="tres-canvas" :clear-color="backgroundColor" window-size>
    <ShapesToonShader
      :recursionDepth="recursionDepth"
      :cameraPosition="cameraPosition"
      :sceneRotation="sceneRotation"
      :lightStep="lightStep"
      :toon="toon"
    />
  </TresCanvas>
  <div class="control key-legend">
    <span class="key-legend__title">Kamera</span>

    <div class="key-legend__group">
      <kbd class="key" :class="{ 'key--active': n && !shift }">N</kbd>
      <span class="key-legend__label">Rein</span>
    </div>

    <div class="key-legend__group">
      <kbd class="key" :class="{ 'key--active': shift }">Shift</kbd>
      <span class="key-legend__label">+</span>
      <kbd class="key" :class="{ 'key--active': n && shift }">N</kbd>
      <span class="key-legend__label">Raus</span>
    </div>

    <span class="key-legend__title">Szene</span>
    <div class="key-legend__group">
      <div class="key-row">
        <kbd class="key" :class="{ 'key--active': ArrowLeft }">←</kbd>
        <kbd class="key" :class="{ 'key--active': ArrowUp }">↑</kbd>
        <kbd class="key" :class="{ 'key--active': ArrowDown }">↓</kbd>
        <kbd class="key" :class="{ 'key--active': ArrowRight }">→</kbd>
      </div>
      <span class="key-legend__label">Rotation</span>
    </div>

    <span class="key-legend__title">Licht</span>
    <div class="key-legend__group">
      <kbd class="key" :class="{ 'key--active': l }">L</kbd>
      <span class="key-legend__label">Vor</span>
    </div>
    <div class="key-legend__group">
      <kbd class="key" :class="{ 'key--active': i }">I</kbd>
      <span class="key-legend__label">Zurück</span>
    </div>

    <span class="key-legend__title">Shader</span>
    <div class="key-legend__group">
      <kbd class="key" :class="{ 'key--active': toon }">T</kbd>
      <span class="key-legend__label">Toon {{ toon ? "an" : "aus" }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { TresCanvas } from "@tresjs/core";
import ShapesToonShader from "@/components/ShapesToonShader.vue";
import { ref, computed } from "vue";
import { useMagicKeys, whenever, onKeyStroke } from "@vueuse/core";

const {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  n,
  shift,
  l,
  i,
} = useMagicKeys();

const lightStep = ref(0);
const toon = ref(false);

const recursionDepth = ref(4);

const camZ = ref(13);

// Startblick schräg von oben links auf die Szene
const rotX = ref(30);
const rotY = ref(35);

const ANGLE_STEP = 5;
const RADIUS_STEP = 1;

const cameraPosition = computed(() => ({
  x: 0,
  y: 0,
  z: camZ.value,
}));

const sceneRotation = computed(() => ({
  x: rotX.value,
  y: rotY.value,
}));

const clamp = (value: number, min: number, max: number) => {
  return Math.min(Math.max(value, min), max);
};

whenever(ArrowUp, () => {
  rotateSceneUp();
});
whenever(ArrowDown, () => {
  rotateSceneDown();
});
whenever(ArrowLeft, () => {
  rotateSceneLeft();
});
whenever(ArrowRight, () => {
  rotateSceneRight();
});

onKeyStroke(["n", "N"], (e) => {
  if (e.shiftKey) moveCameraAway();
  else moveCameraCloser();
});

// L/l: Lichter einen Schritt weiter auf der Kreisbahn (Shift ohne Effekt)
onKeyStroke(["l", "L"], () => {
  lightStep.value++;
});
// I/i: Lichter einen Schritt zurück
onKeyStroke(["i", "I"], () => {
  lightStep.value--;
});
// T/t: Toon-Shader an/aus (gedrückt halten soll nicht flackern)
onKeyStroke(["t", "T"], (e) => {
  if (e.repeat) return;
  toon.value = !toon.value;
});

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
  rotX.value = (rotX.value + ANGLE_STEP + 360) % 360;
};
const rotateSceneDown = () => {
  rotX.value = (rotX.value - ANGLE_STEP) % 360;
};

const backgroundColor = "#ffffff";
</script>

<style>
.tres-canvas {
  z-index: 5;
}
.sliders,
.control {
  position: relative;
  z-index: 10;
}

@media (max-width: 640px) {
  .sliders {
    margin-left: 2em;
    margin-right: 2em;
    flex-direction: column;
    justify-content: center;
    gap: 1rem;
  }
}

.key-legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.75rem 2rem;
  margin-top: 1rem;
  font-size: 0.9rem;
  color: rgb(var(--v-theme-on-surface));
}
.key-legend__title {
  font-weight: 600;
}

.key-legend__group {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}
.key-legend__label {
  opacity: 0.7;
}

.key-row {
  display: flex;
  gap: 0.25rem;
}

.key {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2rem;
  height: 2rem;
  padding: 0 0.6rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1;
  color: rgb(var(--v-theme-on-surface));
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-border-color), 0.4);
  border-radius: 0.4rem;
  box-shadow: 0 2px 0 rgba(var(--v-border-color), 0.4);
  user-select: none;
  transition:
    transform 0.05s,
    box-shadow 0.05s,
    background-color 0.1s;
}

.key--active {
  transform: translateY(2px);
  box-shadow: 0 0 0 rgba(var(--v-border-color), 0.4);
  background: rgb(var(--v-theme-primary));
  border-color: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
}

@media (hover: none) {
  .key-legend {
    display: none;
  }
}
</style>
