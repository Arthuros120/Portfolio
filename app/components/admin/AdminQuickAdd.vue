<script setup lang="ts">
// A new entry in one line, above its list (mockup V2, boards AdminCandidatures and AdminContacts); on a phone, a card
// under the list. What is typed stays when the save fails, or when he closes the passkey dialog.
const values = defineModel<Record<string, string>>({ required: true })
const props = defineProps<{
  fields: QuickAddField[]
  /** What to do; it throws when it fails. */
  run: () => Promise<void>
  /** Says a refusal of its own; undefined for the usual ones. */
  failure?: (error: unknown, t: (key: string) => string) => string | undefined
}>()
const { t } = useI18n()
const id = useId()
const first = useTemplateRef<HTMLInputElement[]>('inputs')
const form = useTemplateRef('form')
const isPending = ref(false)
const refusal = ref('')

/**
 * Adds the entry, then empties the fields and goes back to the first one, ready for the next, unless he went elsewhere
 * while the list was loading: what he types there must not land here.
 */
async function add() {
  isPending.value = true
  refusal.value = ''
  try {
    await props.run()
    values.value = {}
    const active = document.activeElement
    if (!active || active === document.body || form.value?.contains(active)) focus()
  }
  catch (error) {
    if (!(error instanceof PasskeyDismissed)) refusal.value = props.failure?.(error, t) ?? quickAddFailure(error, t)
  }
  isPending.value = false
}

/** Goes to the first field. */
function focus() {
  first.value?.[0]?.focus()
}
defineExpose({ focus })
</script>

<template>
  <form
    ref="form"
    class="admin-card quick"
    :aria-labelledby="`${id}-title`"
    :style="{ '--quick-columns': `${fields.map(({ share }) => `${share}fr`).join(' ')} auto` }"
    @submit.prevent="add"
  >
    <h2
      :id="`${id}-title`"
      class="quick__title"
    >
      <AdminIcon name="plus" />
      {{ t('admin.quickAdd.title') }}
    </h2>
    <input
      v-for="field in fields"
      :key="field.key"
      ref="inputs"
      v-model="values[field.key]"
      class="admin-input"
      autocomplete="off"
      :type="field.type ?? 'text'"
      :aria-label="field.label"
      :placeholder="field.placeholder ?? field.label"
      :required="field.isRequired"
      :maxlength="field.limit"
      :pattern="field.pattern"
      :title="field.help"
    >
    <AdminButton
      type="submit"
      look="primary"
      class="quick__add"
      icon="plus"
      :label="t('admin.quickAdd.action')"
      :pending="isPending"
    />
    <AdminMessage
      v-if="refusal"
      class="quick__failure"
      :text="refusal"
    />
  </form>
</template>

<style lang="scss" scoped>
.quick {
  display: grid;
  grid-template-columns: var(--quick-columns);
  gap: 0.5rem;
  align-items: center;
  margin-bottom: 0.625rem;
  padding: 0.625rem;
}

// Said by the fields themselves on a computer; drawn above them on a phone.
.quick__title {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

.admin .quick__failure {
  grid-column: 1 / -1;
  margin: 0;
}

@media (width <= 62rem) {
  .quick {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .quick__add {
    grid-column: 1 / -1;
  }
}

@media (width <= 43.75rem) {
  .quick {
    grid-template-columns: minmax(0, 1fr);
    margin: 0.75rem 0 0;
    padding: 0.75rem;
  }

  .quick__title {
    position: static;
    display: flex;
    gap: 0.5rem;
    align-items: center;
    width: auto;
    height: auto;
    margin: 0 0 0.125rem;
    clip-path: none;
    color: var(--ui-text-highlighted);
    font-family: var(--font-sans);
    font-size: 0.9375rem;
    font-weight: 700;
  }

  .quick__add :deep(svg) {
    display: none;
  }
}
</style>
