<script setup lang="ts">
import type { StopKind } from '~/scene/core/types/stops'

// The glyph of a stop's kind (mockup `.gl`): the mini-map, the legend and the step texts share it. Decorative, the
// kind is always written next to it.
defineProps<{ kind: StopKind }>()
</script>

<template>
  <!-- eslint-disable vue/no-v-html -- the site's own drawings (app/utils/drawings/glyphs.ts), never user content -->
  <svg
    class="scene-glyph"
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    v-html="GLYPHS[kind]"
  />
  <!-- eslint-enable vue/no-v-html -->
</template>

<style lang="scss" scoped>
.scene-glyph {
  display: inline-block;
  vertical-align: middle;
  flex: none;
  width: 1.25rem;
  height: 1.25rem;
}
</style>
