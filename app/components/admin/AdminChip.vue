<script setup lang="ts">
// A word on a coloured ground, a status most of the time (mockup V2 `.chip`). As a button, it opens what changes it.
withDefaults(defineProps<{
  label: string
  look?: 'blue' | 'yellow' | 'dark' | 'grey'
  /** What a click on it does, read aloud: it is then a button, with a small arrow. */
  action?: string
}>(), { look: 'grey', action: undefined })
const emit = defineEmits<{ act: [] }>()
</script>

<template>
  <button
    v-if="action"
    type="button"
    class="chip chip--button"
    :class="`chip--${look}`"
    :aria-label="action"
    @click="emit('act')"
  >
    {{ label }}
    <AdminIcon name="chevron-down" />
  </button>
  <span
    v-else
    class="chip"
    :class="`chip--${look}`"
  >{{ label }}</span>
</template>

<style lang="scss" scoped>
.chip {
  display: inline-flex;
  align-items: center;
  padding: 1px 0.5rem;
  border: 1px solid transparent;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1.25rem;
  white-space: nowrap;

  &--button {
    gap: 0.1875rem;
    min-height: 1.75rem;

    svg {
      width: 0.8125rem;
      height: 0.8125rem;
    }

    &:hover {
      box-shadow: 0 0 0 2px var(--ui-border-accented);
    }
  }

  &--blue {
    background: var(--site-chip);
    color: var(--ui-primary);
  }

  &--yellow {
    background: var(--site-accent);
    color: var(--site-on-accent);
  }

  &--dark {
    border-color: var(--ui-text-highlighted);
    background: var(--ui-text-highlighted);
    color: var(--ui-bg);
  }

  &--grey {
    background: var(--ui-bg-elevated);
    color: var(--ui-text);
  }
}
</style>
