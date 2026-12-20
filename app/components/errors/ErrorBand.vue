<script setup lang="ts">
import type { Component } from 'vue'
import type { ErrorCode } from '~/utils/errorPages'

// The drawing of an error page (Spec 15), in a component of its own so the error page loads it only when it shows:
// Nuxt bundles the error page with the app's entry, and the drawings must not weigh on every visit (Spec 18). The
// files are the ones ERROR_BANDS names for the static error pages.
const props = defineProps<{ code: ErrorCode }>()
const drawings: Record<ErrorCode, () => Promise<Component>> = {
  404: () => import('~/assets/svg/bands/lost-bearings.svg'),
  500: () => import('~/assets/svg/bands/damage-aboard.svg'),
  403: () => import('~/assets/svg/bands/restricted-waters.svg'),
  503: () => import('~/assets/svg/bands/dry-dock.svg'),
}
const drawing = computed(() => defineAsyncComponent(drawings[props.code]))
</script>

<template>
  <PageBand :art="drawing" />
</template>
