<script setup lang="ts">
// A card with its title, its count and its rows (mockup V2 `.pn`).
defineProps<{
  title: string
  icon: string
  /** How many it holds, or how many out of the most. */
  count?: number | string
}>()
</script>

<template>
  <section class="admin-card panel">
    <h2 class="panel__title">
      <AdminIcon :name="icon" />
      {{ title }}
      <span
        v-if="count !== undefined"
        class="panel__count"
      >{{ count }}</span>
      <span
        v-if="$slots.action"
        class="panel__action"
      ><slot name="action" /></span>
    </h2>
    <slot />
  </section>
</template>

<style lang="scss" scoped>
.panel {
  padding: 0.875rem 1rem 1rem;
}

.panel__title {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  margin: 0 0 0.625rem;
  color: var(--ui-text-highlighted);
  font-family: var(--font-sans);
  font-size: 0.9375rem;
  font-weight: 700;
}

.panel__action {
  margin-left: auto;
}

.panel__count {
  flex-shrink: 0;
  margin-left: auto;
  color: var(--ui-text-muted);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 400;
}
</style>
