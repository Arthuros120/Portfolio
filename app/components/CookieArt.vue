<!-- The sea biscuit of the language cookie (mockup v11, boards EtatCookie and Legal), decorative. Its bites take the
     colour of the ground it sits on: set --cookie-ground there. -->
<script setup lang="ts">
// The biscuit's holes, drawn like the mockup's sea biscuit.
const holes = [[19, 21], [26.5, 21], [19, 28.5], [26.5, 28.5], [34, 28.5], [19, 36], [26.5, 36], [34, 36], [41.5, 36], [19, 43.5], [26.5, 43.5], [34, 43.5], [41.5, 43.5]]
</script>

<template>
  <svg
    class="cookie-art"
    aria-hidden="true"
    viewBox="0 0 64 64"
  >
    <g transform="rotate(-8 32 33)">
      <rect
        class="outer"
        x="6"
        y="8"
        width="50"
        height="50"
        rx="11"
      />
      <rect
        class="inner"
        x="11.5"
        y="13.5"
        width="39"
        height="39"
        rx="8"
      />
      <circle
        v-for="([x, y], index) in holes"
        :key="index"
        class="hole"
        :cx="x"
        :cy="y"
        r="1.7"
      />
      <circle
        class="bite"
        cx="55"
        cy="10"
        r="12.5"
      />
      <circle
        class="bite"
        cx="43"
        cy="3"
        r="8"
      />
      <circle
        class="bite"
        cx="61.5"
        cy="22"
        r="7"
      />
    </g>
    <rect
      class="outer"
      x="56"
      y="32"
      width="4.6"
      height="4.6"
      rx="1.3"
      transform="rotate(20 58.3 34.3)"
    />
    <rect
      class="outer"
      x="58.4"
      y="40.5"
      width="3.2"
      height="3.2"
      rx="1"
      transform="rotate(-15 60 42.1)"
    />
  </svg>
</template>

<style lang="scss" scoped>
.outer { fill: var(--scene-sail); }
.inner { fill: var(--scene-jib); }
.hole { fill: var(--scene-hull); }
.bite { fill: var(--cookie-ground, var(--site-wash)); }
</style>
