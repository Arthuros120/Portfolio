<script setup lang="ts">
// A load that failed (mockup V2 board AdminErreur): this block takes the place of the content; the menu, the title and
// its buttons stay.
defineProps<{
  /** What was loading, with its article: “les candidatures”. */
  what: string
}>()
const emit = defineEmits<{ retry: [] }>()
const { t } = useI18n()
</script>

<template>
  <AdminBlock
    role="alert"
    icon="triangle-alert"
    warning
    :title="t('admin.failed.title', { what })"
    :text="t('admin.failed.text')"
  >
    <AdminButton
      :label="t('admin.retry')"
      @click="emit('retry')"
    />
  </AdminBlock>
</template>
