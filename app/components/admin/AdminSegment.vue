<script setup lang="ts" generic="Value extends string">
// A choice between a few values, side by side in one pill (mockup V2 `.seg`).
defineProps<{
  /** What is chosen, read aloud before the values. */
  label: string
  /** The values, with how many each one holds when it counts something. */
  options: { value: Value, label: string, icon?: string, count?: number }[]
  /** On a narrow screen: `rows` puts the values two by two, `tight` brings them closer. */
  look?: 'rows' | 'tight'
}>()
const chosen = defineModel<Value>({ required: true })
</script>

<template>
  <div
    class="segment"
    :class="look && `segment--${look}`"
    role="group"
    :aria-label="label"
  >
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="segment__option"
      :aria-pressed="option.value === chosen"
      @click="chosen = option.value"
    >
      <AdminIcon
        v-if="option.icon"
        :name="option.icon"
      />
      {{ option.label }}
      <span
        v-if="option.count !== undefined"
        class="segment__count"
      >{{ option.count }}</span>
    </button>
  </div>
</template>

<style lang="scss" scoped>
.segment {
  display: inline-flex;
  gap: 0.125rem;
  padding: 0.125rem;
  border: 1px solid var(--ui-border-accented);
  border-radius: 624.9375rem;
  background: var(--ui-bg);
}

.segment__option {
  display: inline-flex;
  gap: 0.375rem;
  align-items: center;
  min-height: 2.75rem;
  padding: 0 0.875rem;
  border-radius: 624.9375rem;
  color: var(--ui-text);
  font-size: 0.8125rem;
  font-weight: 500;
  line-height: normal;

  &[aria-pressed="true"] {
    background: var(--ui-primary);
    color: var(--ui-bg);
  }
}

.segment--rows {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  border-radius: 1rem;

  .segment__option {
    justify-content: center;
    border-radius: 0.75rem;
  }
}

.segment--tight .segment__option {
  padding: 0 0.5625rem;
  font-size: 0.78125rem;
}

.segment__count {
  opacity: 0.8;
  font-family: var(--font-mono);
  font-size: 0.75rem;
}
</style>
