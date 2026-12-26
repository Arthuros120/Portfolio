<script setup lang="ts">
// A labelled field (mockup V2 `.fd`). When its save fails, it says so under itself and keeps its text (board
// AdminErreur). The default slot takes another control, a list for example, with the ids to link it.
const model = defineModel<string>({ default: '' })
const props = withDefaults(defineProps<{
  label: string
  /** The small line under the label. */
  hint?: string
  type?: 'text' | 'email' | 'url' | 'password' | 'search' | 'date' | 'time'
  /** More than one line of text. */
  rows?: number
  /** The most characters it takes; shown beside the label once half of them are used. */
  limit?: number
  /** Says beside the label that it can stay empty. */
  optional?: boolean
  /** Shows the count from the first character. */
  alwaysCounted?: boolean
  /** What is wrong, said under the field. */
  error?: string
  /** Shows "Réessayer" beside the error. */
  retryable?: boolean
  /** The slot holds several controls, which name themselves: the label is a plain title. */
  group?: boolean
}>(), { hint: undefined, type: 'text', rows: undefined, limit: undefined, error: undefined })
const emit = defineEmits<{ retry: [] }>()
// A class goes to the frame; everything else to the control.
defineOptions({ inheritAttrs: false })
const { t, n } = useI18n()
const id = useId()
const descriptions = computed(() => [props.hint && `${id}-hint`, props.error && `${id}-error`].filter(Boolean).join(' ') || undefined)
// The mockup's space between the thousands, wider than the one of the language.
const counter = computed(() => `${n(model.value.length)} / ${n(props.limit ?? 0)}`.replaceAll('\u202F', '\u00A0'))
const hasCounter = computed(() => !!props.limit && (props.alwaysCounted || model.value.length > props.limit / 2))
</script>

<template>
  <div
    class="field"
    :class="$attrs.class"
  >
    <span class="field__head">
      <component
        :is="group ? 'span' : 'label'"
        :for="group ? undefined : id"
      >{{ label }}</component>
      <span
        v-if="hasCounter"
        class="field__counter"
      >{{ counter }}</span>
      <span
        v-else-if="optional"
        class="field__optional"
      >{{ t('admin.optional') }}</span>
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
        class="admin-input"
        :class="{ 'admin-input--wrong': error }"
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

.field__optional {
  color: var(--ui-text-muted);
  font-size: 0.75rem;
  font-weight: 400;
}

.field__hint {
  color: var(--ui-text-muted);
  font-size: 0.75rem;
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
