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
  /** 640 px instead of 520. */
  wide?: boolean
  /** Keeps it open while the request runs: its answer changes the screen under it. */
  held?: boolean
  /** Stays open once done: what it holds is filled again. */
  kept?: boolean
  /** What is said while a long request runs. */
  waiting?: string
}>(), { icon: undefined, waiting: '' })
const { t } = useI18n()
const isPending = ref(false)
const hasFailed = ref(false)
const isHeld = computed(() => props.held && isPending.value)
watch(open, () => (hasFailed.value = false))

/** Does it, then closes. A passkey dialog he closed is neither a success nor a failure: this one stays open. */
async function confirm() {
  isPending.value = true
  hasFailed.value = false
  try {
    await props.run()
    if (!props.kept) open.value = false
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
    :wide="wide"
    :dismissible="!isHeld"
  >
    <form @submit.prevent="confirm">
      <slot />
      <AdminMessage
        v-if="hasFailed"
        class="confirm__failure"
        :text="failure"
      />
      <p
        v-if="waiting"
        class="confirm__waiting"
        role="status"
      >
        {{ isPending ? waiting : '' }}
      </p>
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
          :aria-disabled="isHeld"
          @click="isHeld || (open = false)"
        />
      </div>
    </form>
  </AdminDialog>
</template>

<style lang="scss" scoped>
.admin .confirm__failure {
  margin: 0.875rem 0 0;
}

.admin .confirm__waiting {
  margin: 0;

  &:not(:empty) {
    margin-top: 0.875rem;
  }
}

.confirm__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}
</style>
