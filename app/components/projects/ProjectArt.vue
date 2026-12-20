<script setup lang="ts">
import type { PROJECT_COVERS } from '#shared/content/sections'

// A waiting drawing of a project card (Spec 05, mockup), painted with the theme's tokens. Decorative.
const props = defineProps<{ name: typeof PROJECT_COVERS[number] }>()
const art = computed(() => PROJECT_ART[props.name])
</script>

<template>
  <svg
    class="project-art"
    viewBox="0 0 320 200"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    focusable="false"
  >
    <rect
      class="tint"
      width="320"
      height="200"
    />
    <component
      :is="tag"
      v-for="([tag, paint, attributes], index) in art.back"
      :key="index"
      :class="paint"
      v-bind="attributes"
    />
    <SceneBoat
      v-if="name === 'sailboat'"
      x="100"
      y="6"
      width="124"
      height="164"
    />
    <component
      :is="tag"
      v-for="([tag, paint, attributes], index) in art.front"
      :key="`front-${index}`"
      :class="paint"
      v-bind="attributes"
    />
  </svg>
</template>

<style lang="scss" scoped>
// The paints of the mockup's `.art*` classes, on the site's tokens; its `--pri` is the sail blue, not the text blue.
.tint { fill: var(--site-tint); }
.card { fill: var(--ui-bg); stroke: var(--ui-border-accented); stroke-width: 2; }
.primary { fill: var(--site-sail); }
.paper { fill: var(--ui-bg); }
.chip { fill: var(--site-chip); }
.elevated { fill: var(--ui-bg-elevated); }
.muted { fill: var(--ui-text-muted); }
.ink { fill: var(--ui-text-highlighted); }
.cloud { fill: var(--site-cloud); }
.sea-1 { fill: color-mix(in srgb, var(--site-sail) 28%, var(--ui-bg)); }
.sea-2 { fill: color-mix(in srgb, var(--site-sail) 55%, var(--ui-bg)); }
.sea-3 { fill: var(--site-stage-border); }

.line,
.dashed,
.stroke-primary,
.stroke-paper {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.line { stroke: var(--ui-border-accented); stroke-width: 2; }
.dashed { stroke: var(--ui-border-accented); stroke-width: 2; stroke-dasharray: 5 6; }
.stroke-primary { stroke: var(--site-sail); stroke-width: 3; }
.stroke-paper { stroke: var(--ui-bg); stroke-width: 3.5; }
</style>
