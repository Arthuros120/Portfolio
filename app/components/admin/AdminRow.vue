<script setup lang="ts">
// A row of a panel (mockup V2 `.rw`): what it is, a small line under it, and what can be done with it.
defineProps<{
  title: string
  text: string
}>()
</script>

<template>
  <li class="row">
    <span class="row__text">
      <b>{{ title }}</b>
      <span>{{ text }}</span>
    </span>
    <slot />
  </li>
</template>

<style lang="scss" scoped>
.row {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  min-height: 3.25rem;
  padding: 0.375rem 0;
  border-top: 1px solid var(--ui-border);
  font-size: 0.875rem;
}

.row__text {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;

  b {
    display: block;
    color: var(--ui-text-highlighted);
  }

  span {
    display: block;
    color: var(--ui-text-muted);
    font-size: 0.78125rem;
  }
}
</style>
