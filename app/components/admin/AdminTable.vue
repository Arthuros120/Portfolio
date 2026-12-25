<script setup lang="ts" generic="Row extends { id: string }">
// A list of the area: a table on a computer (mockup V2 `.tb`), one card per row on a phone, with the titles of the columns
// as labels (board AdminCandidaturesMobile). Each cell is a slot named after its column.
defineProps<{
  /** What the list holds, read aloud. */
  label: string
  columns: AdminColumn[]
  rows: readonly Row[]
  /** The screen of a row: a button at its end on a computer, the whole card on a phone. */
  to?: (row: Row) => string
  /** What that button does, read aloud: “Ouvrir la candidature …”. */
  openLabel?: (row: Row) => string
}>()
defineSlots<Record<string, (props: { row: Row }) => unknown>>()
const { t } = useI18n()
const isPhone = useIsPhone()
const RouteLink = resolveComponent('NuxtLink')
</script>

<template>
  <ul
    v-if="isPhone"
    class="cards"
    :aria-label="label"
  >
    <li
      v-for="row in rows"
      :key="row.id"
    >
      <component
        :is="to ? RouteLink : 'div'"
        :to="to?.(row)"
        class="card"
      >
        <span class="card__head">
          <span
            v-for="column in columns.filter(({ card }) => card)"
            :key="column.key"
            :class="`card__${column.card}`"
          >
            <slot
              :name="column.key"
              :row="row"
            />
          </span>
        </span>
        <dl class="card__values">
          <template
            v-for="column in columns.filter(({ card }) => !card)"
            :key="column.key"
          >
            <dt>{{ column.label }}</dt>
            <dd>
              <slot
                :name="column.key"
                :row="row"
              />
            </dd>
          </template>
        </dl>
      </component>
    </li>
  </ul>
  <table
    v-else
    class="table"
    :aria-label="label"
  >
    <thead>
      <tr>
        <th
          v-for="column in columns"
          :key="column.key"
          scope="col"
          :style="{ width: column.width }"
        >
          <span :class="{ 'admin-hidden': column.isLabelHidden }">{{ column.label }}</span>
        </th>
        <th
          v-if="to"
          scope="col"
          class="table__open"
        >
          <span class="admin-hidden">{{ t('admin.open') }}</span>
        </th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="row in rows"
        :key="row.id"
      >
        <td
          v-for="column in columns"
          :key="column.key"
        >
          <slot
            :name="column.key"
            :row="row"
          />
        </td>
        <td v-if="to">
          <AdminButton
            small
            icon="chevron-right"
            :to="to(row)"
            :aria-label="openLabel?.(row) ?? t('admin.open')"
          />
        </td>
      </tr>
    </tbody>
  </table>
</template>

<style lang="scss" scoped>
.table {
  width: 100%;
  overflow: clip;
  border: 1px solid var(--ui-border);
  border-radius: 0.625rem;
  border-spacing: 0;
  border-collapse: separate;
  background: var(--ui-bg);
  font-size: 0.875rem;

  th,
  td {
    padding: 0.5625rem 0.75rem;
    border-bottom: 1px solid var(--ui-border);
  }

  th {
    background: var(--ui-bg-elevated);
    color: var(--ui-text);
    font-size: 0.75rem;
    font-weight: 600;
    text-align: left;
  }

  tr:last-child td {
    border-bottom: 0;
  }
}

.table__open {
  width: 8%;
}

// The name of a row and the small line under it, wherever they are.
:slotted(b) {
  display: block;
  color: var(--ui-text-highlighted);
}

:slotted(small) {
  display: block;
  color: var(--ui-text-muted);
  font-size: 0.78125rem;
}

.cards {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.card {
  display: block;
  padding: 0.75rem 0.875rem;
  border: 1px solid var(--ui-border);
  border-radius: 0.625rem;
  background: var(--ui-bg);
  color: var(--ui-text);
}

.card__head {
  display: flex;
  gap: 0.625rem;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.card__aside {
  font-size: 0.8125rem;
}

.card__title {
  min-width: 0;
  font-size: 0.9375rem;

  // As high as the status beside it, so that the small line stays under both.
  :slotted(b) {
    min-height: 1.5rem;
  }

  :slotted(small) {
    margin-top: 1px;
  }
}

.card__values {
  display: grid;
  grid-template-columns: 7rem minmax(0, 1fr);
  gap: 0.1875rem 0.625rem;
  margin: 0;
  font-size: 0.84375rem;

  dt {
    color: var(--ui-text-muted);
    font-size: 0.78125rem;
  }

  dd {
    margin: 0;
    color: var(--ui-text-highlighted);
  }
}
</style>
