<script setup lang="ts">
// The wave line under the title of a screen, with the boat at its start (mockup V2 `.wl`). Decorative.
const id = useId()
</script>

<template>
  <div
    class="admin-wave"
    aria-hidden="true"
  >
    <svg
      class="admin-wave__line"
      focusable="false"
    >
      <defs>
        <pattern
          :id="id"
          width="36"
          height="34"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 26q9-7 18 0q9 7 18 0" />
        </pattern>
      </defs>
      <rect
        width="100%"
        height="34"
        :fill="`url(#${id})`"
      />
    </svg>
    <svg
      class="admin-wave__done"
      viewBox="0 0 36 34"
      focusable="false"
    ><path d="M0 26q9-7 18 0q9 7 18 0" /></svg>
    <SvgoBoat class="admin-wave__boat" />
  </div>
</template>

<style lang="scss" scoped>
// The boat is 24.8 px wide and floats 49.6 px from the left on a computer, 36.2 px on a phone, as drawn.
.admin-wave {
  --boat: 3.1rem;
  --start: 3.125rem;

  position: relative;
  height: 2.125rem;
  overflow: clip;
  overflow-clip-margin: 0.5rem;

  @media (width <= 43.75rem) {
    --boat: 2.2625rem;
    --start: 2.25rem;
  }

  path {
    fill: none;
    stroke: var(--ui-border-accented);
    stroke-width: 1.5;
  }
}

.admin-wave__line {
  position: absolute;
  left: var(--start);
  width: calc(100% - var(--start));
  height: 34px;
}

.admin-wave__done {
  position: absolute;
  left: 0;
  width: 36px;
  height: 34px;
  overflow: visible;

  path {
    stroke: var(--site-sail);
    stroke-width: 2;
    stroke-linecap: round;
  }
}

.admin-wave__boat {
  position: absolute;
  top: -3px;
  left: calc(var(--boat) - 12px);
  width: 24.8px;
  height: 32.8px;
}
</style>
