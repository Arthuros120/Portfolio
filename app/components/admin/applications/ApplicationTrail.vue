<script setup lang="ts">
import type { TrailLine } from '~/utils/adminApplicationSheet'

// The steps of an application, with what it waits for at the top (mockup V2 board AdminCandidature).
defineProps<{ lines: TrailLine[] }>()
const emit = defineEmits<{ propose: [proposal: NonNullable<TrailLine['proposal']>] }>()
const { t } = useI18n()
</script>

<template>
  <AdminTrail
    icon="clock"
    :title="t('admin.applications.sheet.trail')"
    :lines="lines"
    :end="t('admin.applications.sheet.retention')"
  >
    <template #action="{ line }">
      <AdminButton
        v-if="line.compose"
        small
        icon="send"
        :to="line.compose"
        :label="t('admin.applications.step.prepare')"
      />
      <AdminButton
        v-else
        small
        icon="check"
        :label="t(`admin.applications.step.${line.proposal === 'closing' ? 'closingAction' : 'dueAction'}`)"
        @click="emit('propose', line.proposal!)"
      />
    </template>
  </AdminTrail>
</template>
