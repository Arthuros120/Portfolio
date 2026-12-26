<script setup lang="ts">
import { adminIcons } from '#build/admin-icons'

// A Lucide icon of the private area, at the mockup's size. Its drawing comes from the area's own file, written at build
// (modules/private-area.ts): the public pages do not carry it. Decorative: the text beside it says the same.
defineProps<{ name: string }>()
</script>

<template>
  <!-- eslint-disable vue/no-v-html -- the drawing is Lucide's, written at build: nothing a visitor or Arthur types -->
  <svg
    class="admin-icon"
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
    v-html="adminIcons[name]"
  />
</template>

<style lang="scss" scoped>
.admin-icon {
  flex: none;
  width: 1.125rem;
  height: 1.125rem;
}
</style>
