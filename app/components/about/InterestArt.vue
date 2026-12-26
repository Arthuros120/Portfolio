<script setup lang="ts">
import type { INTEREST_ILLUSTRATIONS } from '#shared/content/sections'

// The object of an interest card (Spec 08, mockup v10), painted with the boat's tokens. Decorative: the card's title
// and sentence say the same.
const props = defineProps<{ name: typeof INTEREST_ILLUSTRATIONS[number] }>()
const shapes = computed(() => INTEREST_ART[props.name])
</script>

<template>
  <svg
    class="interest-art"
    viewBox="-80 -152 160 166"
    preserveAspectRatio="xMidYMax meet"
    aria-hidden="true"
    focusable="false"
  >
    <g class="interest-art__object">
      <g
        v-if="name === 'sailboat'"
        class="interest-art__rock"
      >
        <SvgoBoat
          x="-60"
          y="-150"
          width="124"
          height="164"
        />
      </g>
      <component
        :is="tag"
        v-for="([tag, paint, attributes], index) in shapes"
        :key="index"
        :class="paint"
        v-bind="attributes"
      />
    </g>
  </svg>
</template>

<style lang="scss" scoped>
// The paints of the mockup's `.b-*`, `.il-*` and `.ob-*` classes, on the scene's tokens.
.sail { fill: var(--scene-sail); }
.jib { fill: var(--scene-jib); }
.window { fill: var(--scene-win); }
.hull,
.pin { fill: var(--scene-hull); }
.light { fill: var(--site-accent); }

.line-hull,
.line-jib,
.line-window {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.line-hull { stroke: var(--scene-hull); }
.line-jib { stroke: var(--scene-jib); }
.line-window { stroke: var(--scene-win); }

.interest-art {
  display: block;
  width: auto;
  max-width: 100%;
  height: 100%;
}

.interest-art__object {
  transition: transform 0.3s cubic-bezier(0.3, 0.9, 0.4, 1);
}

.interest-art__rock {
  transform-box: fill-box;
  transform-origin: 50% 92%;
}

// Nothing moves by itself: the card's hover or focus lifts the object and rocks the boat (Spec 08).
.interest-card:hover .interest-art__object,
.interest-card:focus-within .interest-art__object {
  transform: translateY(-4px);
}

.interest-card:hover .interest-art__rock,
.interest-card:focus-within .interest-art__rock {
  animation: interest-rock 2.2s ease-in-out infinite;
}

// A card keeps the focus when it is scrolled away: the boat then waits (issue 230).
.about__cards[data-away="true"] .interest-art__rock {
  animation-play-state: paused;
}

// Reduced motion (the system's or the accessibility panel's): the object stays still.
@media (prefers-reduced-motion: reduce) {
  .interest-art__object,
  .interest-art__rock {
    transform: none !important;
    animation: none !important;
  }
}

html.reduce-motion .interest-art__object,
html.reduce-motion .interest-art__rock {
  transform: none !important;
  animation: none !important;
}

@keyframes interest-rock {
  0%,
  100% { transform: translateY(0) rotate(-3deg); }
  50% { transform: translateY(1.5px) rotate(3deg); }
}
</style>
