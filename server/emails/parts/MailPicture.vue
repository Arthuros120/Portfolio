<script setup lang="ts">
import { SITE_URL } from '../../../shared/seo'

// A drawing of public/mail/, by day and, where the mail app follows the theme, by night. It is a decoration: its empty `alt`
// says so, and the e-mail keeps its meaning without it. The address is the same for every reader (no tracking).
defineOptions({ inheritAttrs: false })
defineProps<{
  name: string
  width: number
  height: number
  /** Whether phones have a drawing of their own, not as wide. */
  hasPhone?: boolean
}>()
</script>

<template>
  <picture>
    <template v-if="hasPhone">
      <source
        :srcset="`${SITE_URL}/mail/${name}-phone-night.png`"
        media="(prefers-color-scheme:dark) and (max-width:480px)"
      >
      <source
        :srcset="`${SITE_URL}/mail/${name}-phone.png`"
        media="(max-width:480px)"
      >
    </template>
    <source
      :srcset="`${SITE_URL}/mail/${name}-night.png`"
      media="(prefers-color-scheme:dark)"
    >
    <img
      v-bind="$attrs"
      :src="`${SITE_URL}/mail/${name}.png`"
      :width="width"
      :height="height"
      alt=""
    >
  </picture>
</template>
