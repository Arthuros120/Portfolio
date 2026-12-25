<script setup lang="ts">
// Asks before what cannot be undone (mockup V2 board AdminEnvoi): the slot says what will happen, or holds a field to
// fill, which Enter sends. The dialog stays open
// while the request runs, and says when it fails.
const open = defineModel<boolean>('open', { required: true })
const props = withDefaults(defineProps<{
  title: string
  /** The verb of the button. */
  action: string
  icon?: string
  /** What to do; it throws when it fails. */
  run: () => Promise<void>
  /** The sentence of a failure. */
  failure: string
}>(), { icon: undefined })
const { t } = useI18n()
const isPending = ref(false)
const hasFailed = ref(false)
watch(open, () => (hasFailed.value = false))

/** Does it, then closes. A passkey dialog he closed is neither a success nor a failure: this one stays open. */
async function confirm() {
  isPending.value = true
  hasFailed.value = false
  try {
    await props.run()
    open.value = false
  }
  catch (error) {
    hasFailed.value = !(error instanceof PasskeyDismissed)
  }
  isPending.value = false
}
</script>

<template>
  <AdminDialog
    v-model:open="open"
    :title="title"
  >
    <form @submit.prevent="confirm">
      <slot />
      <AdminMessage
        v-if="hasFailed"
        class="confirm__failure"
        :text="failure"
      />
      <div class="confirm__actions">
        <AdminButton
          type="submit"
          look="primary"
          :icon="icon"
          :label="action"
          :pending="isPending"
        />
        <AdminButton
          :label="t('admin.cancel')"
          @click="open = false"
        />
      </div>
    </form>
  </AdminDialog>
</template>

<style lang="scss" scoped>
.admin .confirm__failure {
  margin: 0.875rem 0 0;
}

.confirm__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}
</style>
