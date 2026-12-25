<script setup lang="ts">
// A line of small waves (mockup patterns #wv and #wv2): pale for the way ahead, the blue of the sail for the way done.
defineProps<{ done?: boolean }>()
const id = useId()
</script>

<template>
  <svg
    height="12"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <pattern
        :id="id"
        width="50"
        height="12"
        patternUnits="userSpaceOnUse"
      >
        <path
          d="M0 7 q12.5 -6 25 0 t25 0"
          fill="none"
          stroke-linecap="round"
          :stroke="done ? 'var(--site-sail)' : 'var(--ui-border-accented)'"
          :stroke-width="done ? 2 : 1.5"
        />
      </pattern>
    </defs>
    <rect
      width="100%"
      height="12"
      :fill="`url(#${id})`"
    />
  </svg>
</template>
