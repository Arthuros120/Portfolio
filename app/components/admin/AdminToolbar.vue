<script setup lang="ts" generic="Filter extends string">
// The search field (mockup V2 `.srch`) and the filters above a list. `/` goes to the search.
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
    <AdminFilters
      v-model="filter"
      :label="filtersLabel"
      :filters="filters"
    />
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

@media (width <= 43.75rem) {
  .toolbar {
    gap: 0.5rem;
  }

  .toolbar__search {
    flex: 1 0 100%;
  }
}
</style>
