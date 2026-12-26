<script setup lang="ts" generic="Row extends { id: string }">
// A list of the area: a table on a computer (mockup V2 `.tb`), one card per row on a phone, with the titles of the columns
// as labels (board AdminCandidaturesMobile). Each cell is a slot named after its column. Its rows can come in groups, each
// under its name: the rows must arrive sorted by group.
const props = defineProps<{
  /** What the list holds, read aloud. */
  label: string
  columns: AdminColumn[]
  rows: readonly Row[]
  /** The screen of a row: a button at its end and a click anywhere on it on a computer, the whole card on a phone. */
  to?: (row: Row) => string
  /** What that button does, read aloud: “Ouvrir la candidature …”. */
  openLabel?: (row: Row) => string
  /** The group of a row, when the list has groups. */
  groupOf?: (row: Row) => string
  /** The name of a group. */
  groupLabel?: (group: string) => string
}>()
defineSlots<Record<string, (props: { row: Row }) => unknown>>()
const { t } = useI18n()
const isPhone = useIsPhone()
const RouteLink = resolveComponent('NuxtLink')

/** The rows by group, in the order they came; one group without a name when the list has none. */
const groups = computed(() => {
  const found: { key: string, label: string, rows: Row[] }[] = []
  for (const row of props.rows) {
    const key = props.groupOf?.(row) ?? ''
    if (found.at(-1)?.key !== key) found.push({ key, label: key && (props.groupLabel?.(key) ?? key), rows: [] })
    found.at(-1)!.rows.push(row)
  }
  return found
})

/**
 * Opens the screen of a row clicked anywhere but on what already does something. A click with a key held, or one that
 * ends a selection of its text, is not a wish to open it.
 * @param event The click.
 * @param row The row.
 */
function openRow(event: MouseEvent, row: Row) {
  const isPlainClick = !event.ctrlKey && !event.metaKey && !event.shiftKey && !getSelection()?.toString()
  if (!props.to || !isPlainClick || (event.target as Element).closest('a, button, input, label')) return
  void navigateTo(props.to(row))
}
</script>

<template>
  <div
    v-if="isPhone"
    class="groups"
  >
    <template
      v-for="group in groups"
      :key="group.key"
    >
      <h2
        v-if="group.label"
        class="group"
      >
        {{ group.label }}<span>{{ group.rows.length }}</span>
      </h2>
      <ul
        class="cards"
        :aria-label="group.label ? `${label}, ${group.label}` : label"
      >
        <li
          v-for="row in group.rows"
          :key="row.id"
        >
          <component
            :is="to ? RouteLink : 'div'"
            :to="to?.(row)"
            class="card"
          >
            <span class="card__head">
              <span
                v-for="column in columns.filter(({ card }) => card === 'title' || card === 'aside')"
                :key="column.key"
                :class="`card__${column.card}`"
              >
                <slot
                  :name="column.key"
                  :row="row"
                />
              </span>
            </span>
            <span
              v-for="column in columns.filter(({ card }) => card === 'line')"
              :key="column.key"
              class="card__line"
            >
              <slot
                :name="column.key"
                :row="row"
              />
            </span>
            <dl
              v-if="columns.some(({ card }) => !card)"
              class="card__values"
            >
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
    </template>
  </div>
  <table
    v-else
    class="table"
    :class="{ 'table--opening': to }"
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
        >
          <span class="admin-hidden">{{ t('admin.open') }}</span>
        </th>
      </tr>
    </thead>
    <tbody
      v-for="group in groups"
      :key="group.key"
    >
      <tr
        v-if="group.label"
        class="table__group"
      >
        <th
          scope="rowgroup"
          :colspan="columns.length + (to ? 1 : 0)"
        >
          {{ group.label }}<span>{{ group.rows.length }}</span>
        </th>
      </tr>
      <tr
        v-for="row in group.rows"
        :key="row.id"
        @click="openRow($event, row)"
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

  tbody:last-child tr:last-child td {
    border-bottom: 0;
  }

  .table__group th {
    padding: 1rem 0.75rem 0.375rem;
    background: none;
    color: var(--ui-text-highlighted);
    font-size: 0.84375rem;
    font-weight: 700;

    span {
      margin-left: 0.375rem;
      color: var(--ui-text-muted);
      font-weight: 400;
    }
  }
}

// A click anywhere on a row opens it; the button at its end is what the keyboard reaches.
.table--opening tbody tr:not(.table__group) {
  cursor: pointer;

  &:hover td {
    background: var(--site-tint);
  }
}

.groups {
  display: grid;
  gap: 0.5rem;
}

.group {
  margin: 0.375rem 0.125rem 0;
  font-family: var(--font-sans);
  color: var(--ui-text-highlighted);
  font-size: 0.84375rem;
  font-weight: 700;

  span {
    margin-left: 0.375rem;
    color: var(--ui-text-muted);
    font-weight: 400;
  }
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

.card__line {
  display: block;
  font-size: 0.875rem;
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
