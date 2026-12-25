<script setup lang="ts">
import type { CvStyle } from '#shared/cv/files'

// One A4 sheet of a CV or of a cover letter, in one of the two styles (Specs 23 and 26). Its look is in _print.scss.
defineProps<{
  look: CvStyle
  /** The one-page file: 10 pt and more air in the style of the site, tighter lines in the plain one. */
  large?: boolean
}>()
</script>

<template>
  <article
    class="paper"
    :class="[`paper--${look}`, { 'paper--large': large }]"
  >
    <slot />
  </article>
</template>

<style lang="scss" src="~/assets/scss/_print.scss"></style>
