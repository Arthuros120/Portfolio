<script setup lang="ts">
// A labelled field (mockup V2 `.fd`). When its save fails, it says so under itself and keeps its text (board
// AdminErreur). The default slot takes another control, a list for example, with the ids to link it.
const model = defineModel<string>({ default: '' })
const props = withDefaults(defineProps<{
  label: string
  /** The small line under the label. */
  hint?: string
  type?: 'text' | 'email' | 'url' | 'password' | 'search' | 'date'
  /** More than one line of text. */
  rows?: number
  /** The most characters it takes; shown beside the label once half of them are used. */
  limit?: number
  /** What is wrong, said under the field. */
  error?: string
  /** Shows "Réessayer" beside the error. */
  retryable?: boolean
}>(), { hint: undefined, type: 'text', rows: undefined, limit: undefined, error: undefined })
const emit = defineEmits<{ retry: [] }>()
// A class goes to the frame; everything else to the control.
defineOptions({ inheritAttrs: false })
const { t } = useI18n()
const id = useId()
const descriptions = computed(() => [props.hint && `${id}-hint`, props.error && `${id}-error`].filter(Boolean).join(' ') || undefined)
const hasCounter = computed(() => !!props.limit && model.value.length > props.limit / 2)
</script>

<template>
  <div
    class="field"
    :class="$attrs.class"
  >
    <span class="field__head">
      <label :for="id">{{ label }}</label>
      <span
        v-if="hasCounter"
        class="field__counter"
      >{{ model.length }} / {{ limit }}</span>
    </span>
    <small
      v-if="hint"
      :id="`${id}-hint`"
      class="field__hint"
    >{{ hint }}</small>
    <slot
      :id="id"
      :described-by="descriptions"
    >
      <component
        :is="rows ? 'textarea' : 'input'"
        :id="id"
        v-bind="{ ...$attrs, class: undefined }"
        class="field__input"
        :class="{ 'field__input--wrong': error }"
        :type="rows ? undefined : type"
        :rows="rows"
        :maxlength="limit"
        :value="model"
        :aria-invalid="error ? true : undefined"
        :aria-describedby="descriptions"
        @input="model = ($event.target as HTMLInputElement).value"
      />
    </slot>
    <div
      v-if="error"
      class="field__error"
      role="alert"
    >
      <AdminIcon name="triangle-alert" />
      <span :id="`${id}-error`">{{ error }}</span>
      <AdminButton
        v-if="retryable"
        small
        :label="t('admin.retry')"
        @click="emit('retry')"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.field {
  display: grid;
  gap: 0.25rem;
  margin: 0 0 0.75rem;
  color: var(--ui-text-highlighted);
  font-size: 0.8125rem;
}

.field__head {
  display: flex;
  gap: 0.625rem;
  align-items: baseline;
  justify-content: space-between;
  font-weight: 600;
}

.field__counter {
  color: var(--ui-text-muted);
  font-family: var(--font-mono);
  font-size: 0.71875rem;
  font-weight: 400;
}

.field__hint {
  color: var(--ui-text-muted);
  font-size: 0.75rem;
}

.field__input {
  display: block;
  width: 100%;
  min-height: 2.75rem;
  margin: 0;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--ui-border-accented);
  border-radius: 0.5rem;
  background: var(--ui-bg);
  color: var(--ui-text-highlighted);
  font-size: 0.875rem;
  line-height: 1.5;
  resize: none;

  &:focus-visible {
    outline: 2px solid var(--ui-primary);
    outline-offset: 1px;
  }

  &--wrong {
    border-color: var(--admin-warning);
  }

  // Safari on iPhone zooms on a field whose text is under 16 px.
  @media (pointer: coarse) {
    font-size: 1rem;
  }
}

.field__error {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  margin-top: 0.25rem;
  color: var(--admin-warning);
  font-weight: 600;

  span {
    flex: 1;
    min-width: 0;
  }
}
</style>
