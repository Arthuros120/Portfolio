<script setup lang="ts">
import type { StopKind } from '~/scene/engine/types'

// The glyph of a stop's kind (mockup `.gl`): the mini-map, the legend and the step texts share it. Decorative, the
// kind is always written next to it.
const props = defineProps<{ kind: StopKind }>()

/** Which drawing each kind takes: a student job is the drum and its pennant, a job a pier, as in the scene. */
const DRAWINGS: Record<StopKind, string> = {
  'start': 'start',
  'education': 'school',
  'student-job': 'drum',
  'internship': 'cone',
  'job': 'pier',
  'business': 'skiff',
  'call': 'call',
}
const drawing = computed(() => DRAWINGS[props.kind])
</script>

<template>
  <span
    class="scene-glyph"
    aria-hidden="true"
  >
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <g v-if="drawing === 'start'"><rect
        x="2.5"
        y="14.2"
        width="13"
        height="2.8"
        rx=".9"
      /><path d="M6 17v4.5M12 17v4.5M9 14.2V3.4M9 3.4l7.6 2.7L9 8.8" /></g>
      <g v-else-if="drawing === 'school'"><rect
        x="4"
        y="17.5"
        width="16"
        height="4"
        rx="2"
      /><path d="M8.2 17.5 9.6 9.5h4.8l1.4 8M10.4 9.5V6.4h3.2v3.1M9.4 6.4 12 3.5l2.6 2.9z" /></g>
      <g v-else-if="drawing === 'drum'"><rect
        x="4"
        y="17.5"
        width="16"
        height="4"
        rx="2"
      /><path d="M7.5 17.5V10.2a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v7.3M12 9.2V2.8M12 2.8l4.8 1.7L12 6.2" /></g>
      <g v-else-if="drawing === 'cone'"><rect
        x="4"
        y="17.5"
        width="16"
        height="4"
        rx="2"
      /><path d="M7.4 17.5 11.3 8.8a.8.8 0 0 1 1.4 0l3.9 8.7M12 8.2V6.6" /><circle
        cx="12"
        cy="4.6"
        r="1.9"
      /></g>
      <path
        v-else-if="drawing === 'skiff'"
        d="M2.6 13.4h18.8c-.4 3.4-1.8 6-4.2 7.8H6.4c-2.1-1.8-3.3-4.4-3.8-7.8zM10 13.4V3M10 3h7v4.8h-7"
      />
      <!-- The port to come is the pier drawn in dashes. -->
      <g
        v-else
        :stroke-dasharray="drawing === 'call' ? '2 2.3' : undefined"
      ><rect
        x="2.5"
        y="12.2"
        width="19"
        height="2.8"
        rx=".9"
      /><path d="M6.5 15v6M12 15v6M17.5 15v6M5.5 12.2V6.6M17.5 12.2V9.8M16.2 9.8h2.6" /><rect
        x="3.9"
        y="3.4"
        width="3.2"
        height="3.2"
        rx=".6"
      /></g>
    </svg>
  </span>
</template>

<style lang="scss" scoped>
.scene-glyph {
  display: inline-flex;
  flex: none;
  width: 1.25rem;
  height: 1.25rem;

  svg {
    display: block;
    width: 100%;
    height: 100%;
  }
}
</style>
