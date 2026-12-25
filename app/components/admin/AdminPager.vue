<script setup lang="ts">
// The end of a list (mockup V2): how many of its lines are shown, and what shows the next ones under them.
const props = defineProps<{
  text: string
  nextLabel: string
  hasNext: boolean
  /** What loads the next lines; it throws when it fails. */
  more: () => Promise<void>
}>()
const { t } = useI18n()
const isPending = ref(false)
const hasFailed = ref(false)

/** Shows the next lines. */
async function showMore() {
  isPending.value = true
  hasFailed.value = false
  try {
    await props.more()
  }
  catch (error) {
    hasFailed.value = !(error instanceof PasskeyDismissed)
  }
  isPending.value = false
}
</script>

<template>
  <AdminMessage
    v-if="hasFailed"
    class="pager__failure"
    :text="t('admin.failed.text')"
  />
  <div class="pager">
    <span role="status">{{ text }}</span>
    <AdminButton
      v-if="hasNext"
      class="pager__next"
      small
      trailing-icon="chevron-right"
      :label="nextLabel"
      :pending="isPending"
      @click="showMore"
    />
  </div>
</template>

<style lang="scss" scoped>
.admin .pager__failure {
  margin: 0.625rem 0 0;
}

.pager {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  min-height: 2.75rem;
  margin-top: 0.625rem;
  color: var(--ui-text-muted);
  font-size: 0.8125rem;
}

.pager__next {
  margin-left: auto;
}
</style>
