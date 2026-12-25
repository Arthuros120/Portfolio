<script setup lang="ts">
// A word on a coloured ground, a status most of the time (mockup V2 `.chip`).
withDefaults(defineProps<{
  label: string
  look?: 'blue' | 'yellow' | 'dark' | 'grey'
}>(), { look: 'grey' })
</script>

<template>
  <span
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
