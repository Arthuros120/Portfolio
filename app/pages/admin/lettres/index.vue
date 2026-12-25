<script setup lang="ts">
import type { LetterBlock, LetterList, LetterRow, LetterState } from '#shared/admin/letterRows'
import { LETTER_STATES } from '#shared/admin/vocabulary'

// The cover letters and their base paragraphs (Spec 26; mockup V2 board AdminLettres). The tab and the state shown are in
// the address and the words searched are not, as for the applications.
const { t } = useI18n()
const words = useAdminDate()
const route = useRoute()

const tab = computed<'letters' | 'blocks'>({
  get: () => route.query.vue === 'paragraphes' ? 'blocks' : 'letters',
  set: value => navigateTo({ query: value === 'blocks' ? { vue: 'paragraphes' } : {} }, { replace: true }),
})
const letterState = computed<LetterState | 'all'>({
  get: () => LETTER_STATES.find(name => name === route.query.etat) ?? 'all',
  set: value => navigateTo({ query: value === 'all' ? {} : { etat: value } }, { replace: true }),
})
const typed = ref('')
const search = useSettled(typed)
const { data, rows, state, load, more } = useAdminList<LetterRow, LetterList>('letters', () => ({
  state: letterState.value === 'all' ? undefined : letterState.value,
  search: search.value.trim() || undefined,
}))
const { data: blocks, state: blocksState, load: loadBlocks } = useAdminData<LetterBlock[]>('letter-blocks')
/** Both are asked at once, and shown together. */
const pageState = computed(() => (['failed', 'loading'] as const).find(name => state.value === name || blocksState.value === name) ?? 'ready')

/** Asks again for what failed. */
function retry() {
  if (state.value === 'failed') load()
  if (blocksState.value === 'failed') loadBlocks()
}

const total = computed(() => Object.values(data.value?.counts ?? {}).reduce((sum, count) => sum + count, 0))
const shownTotal = computed(() => letterState.value === 'all' ? total.value : data.value?.counts[letterState.value] ?? 0)
/** The first day: nothing to search nor to sort yet. */
const isFirstDay = computed(() => total.value === 0 && !search.value.trim())
const tabs = computed(() => [
  { value: 'letters' as const, label: t('admin.letters.tab.letters'), count: total.value },
  { value: 'blocks' as const, label: t('admin.letters.tab.blocks'), count: blocks.value?.length ?? 0 },
])
const filters = computed(() => [
  { key: 'all' as const, label: t('admin.letters.all'), count: total.value },
  ...LETTER_STATES.map(key => ({ key, label: t(`admin.letters.filter.${key}`), count: data.value?.counts[key] ?? 0 })),
])
const noneText = computed(() => t(`admin.applications.none.${!search.value.trim() ? 'filter' : letterState.value === 'all' ? 'search' : 'both'}`, {
  search: search.value.trim(),
  filter: letterState.value === 'all' ? '' : t(`admin.letters.filter.${letterState.value}`),
}))

/** Shows every letter again. */
function showAll() {
  typed.value = search.value = ''
  letterState.value = 'all'
}

const isChoosing = ref(false)
const source = shallowRef<LetterRow>()
const added = ref('')

/**
 * Asks for the application of a new letter.
 * @param letter The letter to copy, if there is one.
 */
function choose(letter?: LetterRow) {
  source.value = letter
  isChoosing.value = true
}

/**
 * Shows the list with its new letter.
 * @param company The company it is for.
 */
async function showCreated(company: string) {
  added.value = t('admin.letters.added', { company })
  await load()
}

const blockList = useTemplateRef('blockList')
const columns = computed<AdminColumn[]>(() => [
  { key: 'application', label: t('admin.letters.column.application'), width: '27%', card: 'title' },
  { key: 'contact', label: t('admin.letters.column.contact'), width: '16%' },
  { key: 'language', label: t('admin.letters.column.language'), width: '11%' },
  { key: 'style', label: t('admin.letters.column.style'), width: '13%' },
  { key: 'state', label: t('admin.letters.column.state'), width: '11%', card: 'aside' },
  { key: 'last', label: t('admin.letters.column.last'), width: '14%' },
  { key: 'duplicate', label: t('admin.letters.column.duplicate'), width: '8%', isLabelHidden: true },
])
</script>

<template>
  <AdminPage
    :title="t('admin.menu.letters')"
    :what="t('admin.letters.what')"
    :state="pageState"
    @retry="retry"
  >
    <template #lead>
      {{ t('admin.letters.lead') }}
    </template>
    <template #actions>
      <AdminButton
        look="primary"
        icon="plus"
        :label="t(tab === 'letters' ? 'admin.letters.new' : 'admin.letters.blocks.new')"
        @click="tab === 'letters' ? choose() : blockList?.edit()"
      />
    </template>
    <div class="letters__bar">
      <AdminSegment
        v-model="tab"
        :label="t('admin.letters.show')"
        :options="tabs"
      />
      <AdminToolbar
        v-if="tab === 'letters' && !isFirstDay"
        v-model:search="typed"
        v-model:filter="letterState"
        class="letters__toolbar"
        :label="t('admin.letters.search')"
        :placeholder="t('admin.letters.searchHint')"
        :filters-label="t('admin.letters.filters')"
        :filters="filters"
      />
    </div>
    <p
      class="letters__added"
      :class="{ 'admin-hidden': !added || tab === 'blocks' }"
      role="status"
    >
      {{ added }}
    </p>
    <template v-if="tab === 'letters'">
      <AdminEmpty
        v-if="isFirstDay"
        :title="t('admin.letters.empty.title')"
        :text="t('admin.letters.empty.text')"
      />
      <AdminEmpty
        v-else-if="!rows.length"
        search
        :title="t('admin.letters.none.title')"
        :text="noneText"
      >
        <AdminButton
          :label="t('admin.applications.none.all')"
          @click="showAll"
        />
      </AdminEmpty>
      <template v-else>
        <AdminTable
          :label="t('admin.letters.list')"
          :columns="columns"
          :rows="rows"
        >
          <template #application="{ row }">
            <NuxtLink
              class="letters__application"
              :to="`/admin/candidatures/${row.applicationId}`"
            >
              {{ row.company }}
            </NuxtLink><small>{{ row.jobTitle }}</small>
          </template>
          <template #contact="{ row }">
            {{ row.contact ?? t('admin.letters.noContact') }}
          </template>
          <template #language="{ row }">
            <span :lang="row.language">{{ t(`admin.letters.language.${row.language}`) }}</span>
          </template>
          <template #style="{ row }">
            {{ t(`admin.letters.style.${row.style}`) }}
          </template>
          <template #state="{ row }">
            <AdminChip
              :look="LETTER_LOOKS[row.state]"
              :label="t(`admin.letters.state.${row.state}`)"
            />
          </template>
          <template #last="{ row }">
            {{ lastGestureText(row, words) }}
          </template>
          <template #duplicate="{ row }">
            <AdminButton
              small
              icon="copy"
              :aria-label="t('admin.letters.duplicate', { company: row.company })"
              @click="choose(row)"
            />
          </template>
        </AdminTable>
        <!-- The board has no such line: it comes with a second page only. -->
        <AdminPager
          v-if="shownTotal > rows.length"
          :text="t('admin.letters.shown', { shown: rows.length, total: shownTotal }, rows.length)"
          :next-label="t('admin.letters.next')"
          :has-next="!!data?.next"
          :more="more"
        />
      </template>
    </template>
    <LetterBlocks
      ref="blockList"
      class="letters__blocks"
      :blocks="blocks ?? []"
      :only-defaults="tab === 'letters'"
      @changed="loadBlocks"
    />
    <LetterApplication
      v-model:open="isChoosing"
      :source="source"
      @created="showCreated"
    />
  </AdminPage>
</template>

<style lang="scss" scoped>
.letters__bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.625rem;
  align-items: center;
  margin-bottom: 0.625rem;
}

// The search and the filters stand on the line of the tabs, as on the board.
.letters__toolbar {
  display: contents;
}

.admin .letters__added:not(.admin-hidden) {
  margin-bottom: 0.625rem;
  color: var(--admin-success);
  font-size: 0.84375rem;
  font-weight: 600;
}

.letters__application {
  display: block;
  color: var(--ui-text-highlighted);
  font-weight: 700;
}

.letters__blocks {
  margin-top: 0.75rem;
}

@media (width <= 43.75rem) {
  .letters__bar {
    gap: 0.5rem;
  }
}
</style>
