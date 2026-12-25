<script setup lang="ts">
import type { CvStyle } from '#shared/cv/files'

// The keywords of a step: pills in the style of the site, a line of words for the software that reads CVs.
defineProps<{
  look: CvStyle
  keywords: string[]
  /** What the plain style writes before them. */
  label: string
}>()
</script>

<template>
  <template v-if="keywords.length">
    <p
      v-if="look === 'site'"
      class="cv-pills"
    >
      <span
        v-for="keyword in keywords"
        :key="keyword"
      >{{ keyword }}</span>
    </p>
    <p v-else>
      {{ label }} {{ keywords.join(', ') }}
    </p>
  </template>
</template>
