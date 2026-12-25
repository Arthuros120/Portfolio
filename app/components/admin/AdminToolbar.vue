<script setup lang="ts" generic="Filter extends string">
// The search field and the filters above a list (mockup V2 `.srch` and `.flt`). `/` goes to the search; on a phone the
// filters stand on one line that scrolls (board AdminCandidaturesMobile).
defineProps<{
  /** What is searched, read aloud. */
  label: string
  placeholder: string
  /** What the filters sort, read aloud. */
  filtersLabel: string
  filters: { key: Filter, label: string, count: number }[]
}>()
const search = defineModel<string>('search', { required: true })
const filter = defineModel<Filter>('filter', { required: true })
const id = useId()
const field = useTemplateRef('field')
defineShortcuts({ '/': () => field.value?.focus() })
</script>

<template>
  <div class="toolbar">
    <div class="toolbar__search">
      <label
        :for="id"
        class="admin-hidden"
      >{{ label }}</label>
      <AdminIcon name="search" />
      <input
        :id="id"
        ref="field"
        v-model="search"
        class="admin-input toolbar__input"
        type="search"
        autocomplete="off"
        maxlength="120"
        :placeholder="placeholder"
      >
      <kbd
        class="admin-key toolbar__key"
        aria-hidden="true"
      >/</kbd>
    </div>
    <div
      class="toolbar__filters"
      role="group"
      :aria-label="filtersLabel"
    >
      <button
        v-for="entry in filters"
        :key="entry.key"
        type="button"
        class="toolbar__filter"
        :aria-pressed="entry.key === filter"
        @click="filter = entry.key"
      >
        {{ entry.label }}<span class="toolbar__count">{{ entry.count }}</span>
      </button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.625rem;
  align-items: center;
  margin-bottom: 0.625rem;
}

.toolbar__search {
  position: relative;
  flex: 0 1 18.75rem;

  svg {
    position: absolute;
    top: 0.8125rem;
    left: 0.75rem;
    color: var(--ui-text-muted);
  }
}

.toolbar__input {
  padding-inline: 2.375rem 2.25rem;
}

.toolbar__key {
  position: absolute;
  top: 0.8125rem;
  right: 0.625rem;
}

.toolbar__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}

.toolbar__filter {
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

.toolbar__count {
  opacity: 0.8;
  font-family: var(--font-mono);
  font-size: 0.75rem;
}

@media (width <= 43.75rem) {
  .toolbar {
    gap: 0.5rem;
  }

  .toolbar__search {
    flex: 1 0 100%;
  }

  // To the edges of the screen, so that a filter cut by the side says that the line scrolls.
  .toolbar__filters {
    flex-wrap: nowrap;
    margin-inline: -0.875rem;
    padding-inline: 0.875rem;
    overflow-x: auto;
    scrollbar-width: none;
  }
}
</style>
