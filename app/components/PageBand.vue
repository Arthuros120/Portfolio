<script setup lang="ts">
import type { PageBandArt } from '~/utils/bands/types'

// The drawing that opens an annex page (legal notice, error pages; Spec 12 and 17, mockup boards Legal and Erreur).
// Decorative. The shapes come from the mockup through scripts/page-bands.mjs; this component paints them with the
// scene's day palette in the light theme and its night palette in the dark one, and animates them like the mockup.
const props = defineProps<{ art: PageBandArt }>()

// The band is as tall as the drawing's view box in CSS pixels on wide screens, about 60 % of it on phones (mockup).
const size = computed(() => {
  const [, , width, height] = props.art.viewBox.split(' ').map(Number)
  return { '--band-ratio': `${width} / ${height}`, '--band-height': `${height! / 16}rem` }
})
</script>

<template>
  <div
    class="page-band"
    :style="size"
  >
    <svg
      class="page-band__art"
      :viewBox="art.viewBox"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <template
        v-for="(part, index) in art.parts"
        :key="index"
      >
        <!-- The markup is generated from the mockup by scripts/page-bands.mjs, never from content. -->
        <!-- eslint-disable vue/no-v-html -->
        <g
          v-if="typeof part === 'string'"
          v-html="part"
        />
        <!-- eslint-enable vue/no-v-html -->
        <g
          v-else
          :transform="part.boat.transform"
        >
          <g :class="part.boat.motion">
            <SceneBoat
              x="-60"
              y="-150"
              width="124"
              height="164"
            />
          </g>
        </g>
      </template>
    </svg>
  </div>
</template>

<style lang="scss">
// Not scoped: the shapes come through v-html. Every rule stays under .page-band.
$paints: sky-1, sky-2, sky-3, sea-1, sea-2, sea-3, sea-4, sea-5, sea-low-1, sea-low-2, sea-low-3, sea-low-4, sea-low-5,
  haze, star, sun, cloud, gull, coast, isle, isle-shade, mill, lighthouse, lighthouse-band, lighthouse-cap, lamp, hull,
  buoy, buoy-text, sail, band, pier, pier-top, pile, rope, white-cap;

.page-band {
  @each $paint in $paints {
    --art-#{$paint}: var(--scene-day-#{$paint});
  }
  --art-day: inline;
  --art-night: none;
  --art-haze-opacity: 0.7;
  --art-white-cap-opacity: 0.95;
  --art-wake-opacity: 0.5;

  position: relative;
  overflow: hidden;
  line-height: 0;

  // The sea's edge into the page, as under the error bands of the mockup.
  &::after {
    content: "";
    position: absolute;
    inset: auto 0 -1px;
    height: 16px;
    background: var(--ui-bg);
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='16' viewBox='0 0 80 16'%3E%3Cpath d='M0 16V9q20-12 40 0t40 0v7z'/%3E%3C/svg%3E") repeat-x left bottom / 80px 16px;
  }

  .page-band__art {
    display: block;
    width: 100%;
    height: auto;
    aspect-ratio: var(--band-ratio);
    max-height: var(--band-height);

    @media (width < 40rem) {
      aspect-ratio: auto;
      height: calc(var(--band-height) * 0.6);
    }
  }

  .art-day { display: var(--art-day); }
  .art-night { display: var(--art-night); }
  .art-star { fill: var(--art-star); opacity: 0.7; }
  .art-sun,
  .art-moon { fill: var(--art-sun); }
  .art-halo { fill: var(--site-accent); opacity: 0.13; }
  .art-halo-outer { opacity: 0.2; }
  .art-cloud { fill: var(--art-cloud); }
  .art-gull { fill: none; stroke: var(--art-gull); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
  .art-coast { fill: var(--art-coast); }
  .art-isle { fill: var(--art-isle); }
  .art-isle-shade { fill: var(--art-isle-shade); }
  .art-hatch { fill: none; stroke: var(--port-hatch); stroke-width: 1; }
  .art-mill { fill: none; stroke: var(--art-mill); stroke-linecap: round; }
  .art-lighthouse { fill: var(--art-lighthouse); }
  .art-lighthouse-band { fill: var(--art-lighthouse-band); }
  .art-lighthouse-cap { fill: var(--art-lighthouse-cap); }
  .art-light { fill: var(--site-accent); }
  .art-lamp { fill: var(--art-lamp); }
  .art-ray { fill: none; stroke: var(--site-accent); stroke-width: 1.7; stroke-linecap: round; }
  .art-hull,
  .art-head { fill: var(--art-hull); }
  .art-line,
  .art-leg { fill: none; stroke: var(--art-hull); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
  .art-leg { stroke-width: 2.7; }
  .art-buoy { fill: var(--art-buoy); }
  .art-sign { fill: var(--art-buoy-text); font: 600 15px var(--site-font-text); text-anchor: middle; }
  .art-flag { fill: var(--art-sail); }
  .art-band { fill: var(--art-band); }
  .art-pier { fill: var(--art-pier); }
  .art-pier-top { fill: var(--art-pier-top); }
  .art-pile { fill: var(--art-pile); }
  .art-rope { fill: none; stroke: var(--art-rope); stroke-width: 1.5; opacity: 0.8; }
  .art-white-cap { fill: var(--art-white-cap); opacity: var(--art-white-cap-opacity); }
  .art-wake {
    fill: none;
    stroke: var(--art-white-cap);
    stroke-linecap: round;
    stroke-width: calc(1px + var(--depth) * 0.22px);
    opacity: calc(var(--art-wake-opacity) * (0.6 + var(--depth) * 0.12));
  }

  // What moves, as in the mockup: the sea drifts, the boat and the buoys rock, the lights blink.
  .art-bob,
  .art-buoy-rock { transform-box: fill-box; }
  .art-drift { animation: art-drift var(--duration) linear infinite; }
  .art-bob { transform-origin: 50% 92%; animation: art-bob 4.2s ease-in-out infinite; }
  .art-buoy-rock { transform-origin: 50% 100%; animation: art-buoy-rock 3.4s ease-in-out infinite; }
  .art-spin { transform-box: view-box; transform-origin: 0 0; animation: art-spin 9s linear infinite; }
  .art-blink { animation: art-blink 3.4s ease-in-out infinite; }
  .art-flash { animation: art-flash 3.2s linear infinite; }
  .art-beam { animation: art-beam 4.5s ease-in-out infinite; }

  @media (prefers-reduced-motion: reduce) {
    .art-moving { animation: none; }
  }
}

.dark .page-band {
  @each $paint in $paints {
    --art-#{$paint}: var(--scene-night-#{$paint});
  }
  --art-day: none;
  --art-night: inline;
  --art-haze-opacity: 0.14;
  --art-white-cap-opacity: 0.5;
  --art-wake-opacity: 0.22;
}

html.reduce-motion .page-band .art-moving { animation: none; }

@keyframes art-drift { to { transform: translateX(var(--drift)); } }
@keyframes art-bob {
  0%, 100% { transform: translateY(0) rotate(-1.4deg); }
  50% { transform: translateY(2.5px) rotate(1.6deg); }
}
@keyframes art-buoy-rock {
  0%, 100% { transform: translateY(0) rotate(-2.5deg); }
  50% { transform: translateY(2px) rotate(2.5deg); }
}
@keyframes art-spin { to { transform: rotate(360deg); } }
@keyframes art-blink {
  0%, 62%, 100% { opacity: 1; }
  72%, 90% { opacity: 0.15; }
}
@keyframes art-flash {
  0%, 9% { opacity: 1; }
  16%, 100% { opacity: 0; }
}
@keyframes art-beam {
  0%, 100% { opacity: 0.45; }
  50% { opacity: 1; }
}
</style>
