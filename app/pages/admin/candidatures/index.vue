<script setup lang="ts">
import { APPLICATION_BOUNDS } from '#shared/admin/applicationRows'
import type { ApplicationList, ApplicationRow, ApplicationStatus } from '#shared/admin/applicationRows'
import { APPLICATION_STATUSES } from '#shared/admin/vocabulary'

// The applications (Spec 28; mockup V2 boards AdminCandidatures, AdminCandidaturesMobile and AdminVide). The status shown
// is in the address (`?statut=sent`), so that the dashboard can lead to it; the words searched are not, since an address
// stays in the history of the browser.
const { t } = useI18n()
const words = useAdminDate()
const { request } = useAdminArea()
const isPhone = useIsPhone()
const route = useRoute()

const status = computed<ApplicationStatus | 'all'>({
  get: () => APPLICATION_STATUSES.find(name => name === route.query.statut) ?? 'all',
  set: value => navigateTo({ query: value === 'all' ? {} : { statut: value } }, { replace: true }),
})
const typed = ref('')
const search = useSettled(typed)
const { data, rows, state, load, more } = useAdminList<ApplicationRow, ApplicationList>('applications', () => ({
  status: status.value === 'all' ? undefined : status.value,
  search: search.value.trim() || undefined,
}))

const total = computed(() => Object.values(data.value?.counts ?? {}).reduce((sum, count) => sum + count, 0))
const shownTotal = computed(() => status.value === 'all' ? total.value : data.value?.counts[status.value] ?? 0)
/** The first day: nothing to search nor to sort yet. */
const isFirstDay = computed(() => total.value === 0 && !search.value.trim())
const filters = computed(() => [
  { key: 'all' as const, label: t('admin.applications.all'), count: total.value },
  ...APPLICATION_STATUSES.map(key => ({ key, label: t(`admin.applications.filter.${key}`), count: data.value?.counts[key] ?? 0 })),
])
const noneText = computed(() => t(`admin.applications.none.${!search.value.trim() ? 'filter' : status.value === 'all' ? 'search' : 'both'}`, {
  search: search.value.trim(),
  filter: status.value === 'all' ? '' : t(`admin.applications.filter.${status.value}`),
}))

/** Shows every application again. */
function showAll() {
  typed.value = search.value = ''
  status.value = 'all'
}

const quickAdd = useTemplateRef('quickAdd')
const values = ref<Record<string, string>>({})
const added = ref('')
const fields = computed<QuickAddField[]>(() => [
  { key: 'jobTitle', label: t('admin.applications.column.job'), share: 1.2, limit: APPLICATION_BOUNDS.jobTitle, isRequired: true },
  { key: 'company', label: t('admin.applications.field.company'), share: 1, limit: APPLICATION_BOUNDS.company, isRequired: true },
  {
    key: 'offerUrl', label: t('admin.applications.field.offerUrl'), placeholder: t('admin.applications.field.offerUrlHint'), type: 'url', share: 1.6,
    limit: APPLICATION_BOUNDS.offerUrl, pattern: WEB_ADDRESS, help: t('admin.applications.field.offerUrlHelp'),
  },
  { key: 'offerSource', label: t('admin.applications.field.offerSource'), share: 1.1, limit: APPLICATION_BOUNDS.offerSource },
])

/** Creates the application typed in the line, then shows the list with it. */
async function add() {
  added.value = ''
  await request('applications', { method: 'POST', body: values.value })
  added.value = t('admin.applications.added', { job: values.value.jobTitle! })
  await load()
}

// The dashboard leads to the line that adds, once it is drawn.
watch(quickAdd, line => route.hash === '#ajout' && line?.focus())
defineShortcuts({ c: () => quickAdd.value?.focus() })
const columns = computed<AdminColumn[]>(() => [
  { key: 'job', label: t('admin.applications.column.job'), width: '27%', card: 'title' },
  { key: 'status', label: t('admin.applications.column.status'), width: '13%', card: 'aside' },
  { key: 'sent', label: t('admin.applications.column.sent'), width: '21%' },
  { key: 'contact', label: t('admin.applications.column.contact'), width: '14%' },
  { key: 'next', label: t('admin.applications.column.next'), width: '17%' },
])
</script>

<template>
  <AdminPage
    :title="t('admin.menu.applications')"
    :what="t('admin.applications.what')"
    :state="state"
    @retry="load"
  >
    <template #actions>
      <AdminButton
        look="primary"
        icon="plus"
        :label="t('admin.applications.new')"
        shortcut="C"
        @click="quickAdd?.focus()"
      />
    </template>
    <AdminToolbar
      v-if="!isFirstDay"
      v-model:search="typed"
      v-model:filter="status"
      :label="t('admin.applications.search')"
      :placeholder="t('admin.applications.searchHint')"
      :filters-label="t('admin.applications.filters')"
      :filters="filters"
    />
    <!-- On a phone he reads first: the line that adds comes after the list. -->
    <AdminQuickAdd
      v-if="!isPhone"
      ref="quickAdd"
      v-model="values"
      :fields="fields"
      :run="add"
    />
    <p
      class="applications__added"
      :class="{ 'admin-hidden': !added }"
      role="status"
    >
      {{ added }}
    </p>
    <AdminEmpty
      v-if="isFirstDay"
      :title="t('admin.applications.empty.title')"
      :text="t(`admin.applications.empty.${isPhone ? 'textPhone' : 'text'}`)"
    />
    <AdminEmpty
      v-else-if="!rows.length"
      search
      :title="t('admin.applications.none.title')"
      :text="noneText"
    >
      <AdminButton
        :label="t('admin.applications.none.all')"
        @click="showAll"
      />
    </AdminEmpty>
    <template v-else>
      <AdminTable
        :label="t('admin.applications.list')"
        :columns="columns"
        :rows="rows"
        :to="row => `/admin/candidatures/${row.id}`"
        :open-label="row => t('admin.applications.open', { job: row.jobTitle })"
      >
        <template #job="{ row }">
          <b>{{ row.jobTitle }}</b><small>{{ positionText(row, words) }}</small>
        </template>
        <template #status="{ row }">
          <AdminChip
            :look="STATUS_LOOKS[row.status]"
            :label="t(`admin.applications.status.${row.status}`)"
          />
        </template>
        <template #sent="{ row }">
          {{ sendingText(row, words) }}
        </template>
        <template #contact="{ row }">
          {{ row.contact ?? t('admin.applications.noContact') }}
        </template>
        <template #next="{ row }">
          {{ nextActionText(row, words) }}
        </template>
      </AdminTable>
      <AdminPager
        :text="t('admin.applications.shown', { shown: rows.length, total: shownTotal }, rows.length)"
        :next-label="t('admin.applications.next')"
        :has-next="!!data?.next"
        :more="more"
      />
    </template>
    <AdminQuickAdd
      v-if="isPhone"
      ref="quickAdd"
      v-model="values"
      :fields="fields"
      :run="add"
    />
  </AdminPage>
</template>

<style lang="scss" scoped>
.admin .applications__added:not(.admin-hidden) {
  margin-bottom: 0.625rem;
  color: var(--admin-success);
  font-size: 0.84375rem;
  font-weight: 600;
}
</style>
