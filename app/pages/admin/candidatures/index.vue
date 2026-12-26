<script setup lang="ts">
import type { ApplicationList, ApplicationRow, ApplicationStatus } from '#shared/admin/applicationRows'
import { APPLICATION_STATUSES } from '#shared/admin/vocabulary'

// The applications (Spec 28; mockup V2 boards AdminCandidatures, AdminCandidaturesMobile and AdminVide), in groups, the
// most pressing first. The status shown is in the address (`?statut=sent`), so that the dashboard can lead to it; the words searched are not, since an address
// stays in the history of the browser.
const { t } = useI18n()
const words = useAdminDate()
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

const isAdding = ref(false)
defineShortcuts({ c: () => (isAdding.value = true) })

const marked = ref<ApplicationRow>()
const isMarking = ref(false)

/**
 * Opens what changes the status of a line.
 * @param row The application.
 */
function mark(row: ApplicationRow) {
  marked.value = row
  isMarking.value = true
}

// The action comes right after the job: it is what he reads the list for. The contact is on the sheet.
const columns = computed<AdminColumn[]>(() => [
  { key: 'job', label: t('admin.applications.column.job'), width: '32%', card: 'title' },
  { key: 'next', label: t('admin.applications.column.next'), width: '27%', card: 'line' },
  { key: 'status', label: t('admin.applications.column.status'), width: '17%', card: 'aside' },
  { key: 'sent', label: t('admin.applications.column.sent'), width: '19%', card: 'hidden' },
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
        @click="isAdding = true"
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
    <AdminEmpty
      v-if="isFirstDay"
      :title="t('admin.applications.empty.title')"
      :text="t('admin.applications.empty.text')"
    >
      <AdminButton
        look="primary"
        icon="plus"
        :label="t('admin.applications.empty.action')"
        @click="isAdding = true"
      />
    </AdminEmpty>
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
        :group-of="row => urgencyOf(row, words.daysAhead)"
        :group-label="group => t(`admin.applications.group.${group}`)"
      >
        <template #job="{ row }">
          <b>{{ row.jobTitle }}</b><small>{{ positionText(row, words) }}</small>
        </template>
        <template #next="{ row }">
          <span :class="{ applications__late: nextActionParts(row, words).isLate }">{{ nextActionParts(row, words).action }}</span>
          <small v-if="nextActionParts(row, words).when">{{ nextActionParts(row, words).when }}</small>
        </template>
        <template #status="{ row }">
          <AdminChip
            :look="STATUS_LOOKS[row.status]"
            :label="t(`admin.applications.status.${row.status}`)"
            :action="isPhone ? undefined : t('admin.applications.changeStatus', { job: row.jobTitle, status: t(`admin.applications.status.${row.status}`) })"
            @act="mark(row)"
          />
        </template>
        <template #sent="{ row }">
          {{ row.sentAt ? words.dayMonth(row.sentAt) : t('admin.applications.notSent') }}
          <small v-if="row.sentAt">{{ sendingDetails(row, words) }}</small>
        </template>
      </AdminTable>
      <AdminPager
        :text="t('admin.applications.shown', { shown: rows.length, total: shownTotal }, rows.length)"
        :next-label="t('admin.applications.next')"
        :has-next="!!data?.next"
        :more="more"
      />
    </template>
    <ApplicationNew
      v-model:open="isAdding"
      @added="load"
    />
    <ApplicationMark
      v-if="marked"
      v-model:open="isMarking"
      :sheet="marked"
      :proposed="marked.status"
      @saved="load"
    />
  </AdminPage>
</template>

<style lang="scss" scoped>
.applications__late {
  color: var(--admin-warning);
  font-weight: 600;
}
</style>
