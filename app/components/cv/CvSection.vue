<script setup lang="ts">
import type { CvStyle } from '#shared/cv/files'

// A section of a CV: its heading, followed by the wave line in the style of the site.
defineProps<{
  look: CvStyle
  /** Left out, nothing is written above the content: the section goes on from the sheet before. */
  title?: string
}>()

/** The line of the headings, 19 waves long whatever its width (mockup board CvSite). */
const WAVE = `M2 5 q7.5 -5 15 0${' t15 0'.repeat(18)}`
</script>

<template>
  <section class="cv-section">
    <h2 v-if="title">
      {{ title }}<svg
        v-if="look === 'site'"
        viewBox="0 0 300 8"
        preserveAspectRatio="none"
        aria-hidden="true"
      ><path :d="WAVE" /></svg>
    </h2>
    <slot />
  </section>
</template>
