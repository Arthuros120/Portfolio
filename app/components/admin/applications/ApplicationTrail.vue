<script setup lang="ts">
import type { TrailLine } from '~/utils/adminApplicationSheet'

// What happened to an application, the newest first (mockup V2 board AdminCandidature). What it waits for stands above
// the columns, in the card of the next thing to do.
defineProps<{ lines: TrailLine[] }>()
const { t } = useI18n()
</script>

<template>
  <AdminTrail
    icon="clock"
    :title="t('admin.applications.sheet.trail')"
    :lines="lines"
    :end="t('admin.applications.sheet.retention')"
  />
</template>
