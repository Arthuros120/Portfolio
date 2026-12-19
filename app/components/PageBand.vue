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
            <g :transform="part.boat.tilt">
              <g :mask="part.boat.mask">
                <SceneBoat
                  x="-60"
                  y="-150"
                  width="124"
                  height="164"
                />
              </g>
            </g>
          </g>
        </g>
      </template>
    </svg>
  </div>
</template>

<!-- Plain CSS, shared with the static error pages (shared/errors/staticPages.ts). -->
<style src="~/assets/css/bands.css"></style>
