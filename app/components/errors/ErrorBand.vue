<script setup lang="ts">
import type { ErrorCode } from '~/utils/bands/errors'
import { ERROR_BANDS } from '~/utils/bands/error-bands'

// The drawing of an error page (Spec 15), in a component of its own so the error page loads it only when it shows.
defineProps<{ code: ErrorCode }>()
</script>

<template>
  <PageBand :art="ERROR_BANDS[code]" />
</template>
