<script setup lang="ts">
import type { Component } from 'vue'

// The drawing that opens an annex page (legal notice, error pages; Spec 12 and 17, mockup boards Legal and Erreur).
// Decorative. The drawings are SVG files of app/assets/svg/bands/, written from the mockup by scripts/page-bands.mjs;
// this frame paints them with the scene's day palette in the light theme and its night palette in the dark one, and
// animates them like the mockup (bands.css).
defineProps<{ art: Component }>()
</script>

<template>
  <div class="page-band">
    <component :is="art" />
  </div>
</template>

<!-- Plain CSS, shared with the static error pages (shared/errors/staticPages.ts). -->
<style src="~/assets/css/bands.css"></style>
