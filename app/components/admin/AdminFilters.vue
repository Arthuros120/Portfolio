<script setup lang="ts" generic="Filter extends string">
// The filters above a list, each with its count (mockup V2 `.flt`). On a phone they stand on one line that scrolls (board
// AdminCandidaturesMobile).
defineProps<{
  /** What they sort, read aloud. */
  label: string
  filters: { key: Filter, label: string, count: number }[]
}>()
const filter = defineModel<Filter>({ required: true })
</script>

<template>
  <div
    class="filters"
    role="group"
    :aria-label="label"
  >
    <button
      v-for="entry in filters"
      :key="entry.key"
      type="button"
      class="filters__one"
      :aria-pressed="entry.key === filter"
      @click="filter = entry.key"
    >
      {{ entry.label }}<span class="filters__count">{{ entry.count }}</span>
    </button>
  </div>
</template>

<style lang="scss" scoped>
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}

.filters__one {
  display: inline-flex;
  flex: none;
  gap: 0.375rem;
  align-items: center;
  min-height: 2.75rem;
  padding: 0 0.75rem;
  border: 1px solid var(--ui-border-accented);
  border-radius: 624.9375rem;
  background: var(--ui-bg);
  color: var(--ui-text-highlighted);
  font-size: 0.8125rem;
  font-weight: 500;
  line-height: normal;
  cursor: pointer;

  &[aria-pressed="true"] {
    border-color: var(--ui-text-highlighted);
    background: var(--ui-text-highlighted);
    color: var(--ui-bg);
  }
}

.filters__count {
  opacity: 0.8;
  font-family: var(--font-mono);
  font-size: 0.75rem;
}

@media (width <= 43.75rem) {
  // To the edges of the screen, so that a filter cut by the side says that the line scrolls.
  .filters {
    flex-wrap: nowrap;
    margin-inline: -0.875rem;
    padding-inline: 0.875rem;
    overflow-x: auto;
    scrollbar-width: none;
  }
}
</style>
