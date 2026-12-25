<script setup lang="ts">
// The grey lines that hold the place of a list while it loads (Spec 24, mockup V2 board AdminChargement). A screen of
// another shape draws its own with `.admin-bone`.
withDefaults(defineProps<{
  rows?: number
  /** The place of the search and of the filters. */
  toolbar?: boolean
}>(), { rows: 6, toolbar: true })

// The widths of the two lines of a row, as drawn, so that the rows do not look like a grid.
const WIDTHS = [[38, 24], [31, 28], [42, 20], [35, 26], [29, 22], [40, 25]] as const
</script>

<template>
  <div aria-hidden="true">
    <div
      v-if="toolbar"
      class="skeleton__toolbar"
    >
      <span class="admin-bone skeleton__search" />
      <span class="admin-bone admin-bone--pill skeleton__filters" />
    </div>
    <div class="admin-card skeleton__list">
      <div
        v-for="row in rows"
        :key="row"
        class="skeleton__row"
      >
        <span class="skeleton__name">
          <span
            class="admin-bone skeleton__line"
            :style="{ width: `${WIDTHS[(row - 1) % WIDTHS.length]![0]}%` }"
          />
          <span
            class="admin-bone skeleton__line skeleton__line--small"
            :style="{ width: `${WIDTHS[(row - 1) % WIDTHS.length]![1]}%` }"
          />
        </span>
        <span class="admin-bone admin-bone--pill skeleton__status" />
        <span class="admin-bone skeleton__date" />
        <span class="admin-bone admin-bone--pill skeleton__button" />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.skeleton__toolbar {
  display: flex;
  gap: 0.625rem;
  margin-bottom: 0.625rem;
}

.skeleton__search {
  flex: 0 1 18.75rem;
  height: 2.75rem;
  border-radius: 0.5rem;
}

.skeleton__filters {
  flex: 0 1 26.25rem;
  align-self: center;
  height: 1.875rem;
}

.skeleton__list {
  padding: 0 1rem;
}

.skeleton__row {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  min-height: 3.25rem;
  padding: 0.375rem 0;
  border-top: 1px solid var(--ui-border);
}

.skeleton__name {
  flex: 1;
  min-width: 0;
}

.skeleton__line {
  height: 0.8125rem;

  &--small {
    height: 0.625rem;
    margin-top: 0.5rem;
  }
}

.skeleton__status {
  width: 5.25rem;
  height: 1.375rem;
}

.skeleton__date {
  width: 7.5rem;
  height: 0.75rem;
}

.skeleton__button {
  width: 2.75rem;
  height: 1.875rem;
}

@media (width <= 43.75rem) {
  .skeleton__date {
    display: none;
  }
}
</style>
