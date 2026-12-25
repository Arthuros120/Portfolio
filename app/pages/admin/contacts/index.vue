<script setup lang="ts">
import type { ApplicationStatus } from '#shared/admin/applicationRows'
import { CONTACT_BOUNDS } from '#shared/admin/contactRows'
import type { ContactList, ContactRow } from '#shared/admin/contactRows'
import { APPLICATION_STATUSES } from '#shared/admin/vocabulary'

// The book of contacts (Spec 22; mockup V2 board AdminContacts). A contact shows the status of its latest application. The
// status shown is in the address and the words searched are not, as for the applications.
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
const { data, rows, state, load, more } = useAdminList<ContactRow, ContactList>('contacts', () => ({
  status: status.value === 'all' ? undefined : status.value,
  search: search.value.trim() || undefined,
}))

const total = computed(() => Object.values(data.value?.counts ?? {}).reduce((sum, count) => sum + count, 0))
const shownTotal = computed(() => status.value === 'all' ? total.value : data.value?.counts[status.value] ?? 0)
/** The first day: nothing to search nor to sort yet. */
const isFirstDay = computed(() => total.value === 0 && !search.value.trim())
/** Only the statuses somebody has, and the one shown: the line of filters stays short. */
const filters = computed(() => [
  { key: 'all' as const, label: t('admin.contacts.all'), count: total.value },
  ...APPLICATION_STATUSES.map(key => ({ key, label: t(`admin.applications.filter.${key}`), count: data.value?.counts[key] ?? 0 }))
    .filter(({ key, count }) => count > 0 || key === status.value),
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
  { key: 'name', label: t('admin.contacts.field.name'), share: 1.1, limit: CONTACT_BOUNDS.name, isRequired: true, pattern: FULL_NAME, help: t('admin.contacts.field.nameHelp') },
  { key: 'email', label: t('admin.contacts.field.email'), type: 'email', share: 1.4, limit: CONTACT_BOUNDS.email, isRequired: true },
  { key: 'company', label: t('admin.contacts.field.company'), share: 1, limit: CONTACT_BOUNDS.company, isRequired: true },
  { key: 'source', label: t('admin.contacts.field.sourceRequired'), share: 1.5, limit: CONTACT_BOUNDS.source, isRequired: true },
])

/** Creates the contact typed in the line, then shows the list with them. */
async function add() {
  added.value = ''
  const { name = '', ...others } = values.value
  await request('contacts', { method: 'POST', body: { ...splitName(name), ...others } })
  added.value = t('admin.contacts.added', { name: name.trim() })
  await load()
}

defineShortcuts({ n: () => quickAdd.value?.focus() })
const columns = computed<AdminColumn[]>(() => [
  { key: 'person', label: t('admin.contacts.column.person'), width: '27%', card: 'title' },
  { key: 'company', label: t('admin.contacts.field.company'), width: '16%' },
  { key: 'status', label: t('admin.contacts.column.status'), width: '13%', card: 'aside' },
  { key: 'mail', label: t('admin.contacts.column.mail'), width: '19%' },
  { key: 'next', label: t('admin.applications.column.next'), width: '16%' },
])
</script>

<template>
  <AdminPage
    :title="t('admin.menu.contacts')"
    :what="t('admin.contacts.what')"
    :state="state"
    @retry="load"
  >
    <template #actions>
      <AdminButton
        look="primary"
        icon="plus"
        :label="t('admin.contacts.new')"
        shortcut="N"
        @click="quickAdd?.focus()"
      />
    </template>
    <AdminToolbar
      v-if="!isFirstDay"
      v-model:search="typed"
      v-model:filter="status"
      :label="t('admin.contacts.search')"
      :placeholder="t('admin.contacts.searchHint')"
      :filters-label="t('admin.contacts.filters')"
      :filters="filters"
    />
    <!-- On a phone he reads first: the line that adds comes after the list. -->
    <AdminQuickAdd
      v-if="!isPhone"
      ref="quickAdd"
      v-model="values"
      :fields="fields"
      :failure="contactFailure"
      :run="add"
    />
    <p
      class="contacts__added"
      :class="{ 'admin-hidden': !added }"
      role="status"
    >
      {{ added }}
    </p>
    <AdminEmpty
      v-if="isFirstDay"
      :title="t('admin.contacts.empty.title')"
      :text="t(`admin.contacts.empty.${isPhone ? 'textPhone' : 'text'}`)"
    />
    <AdminEmpty
      v-else-if="!rows.length"
      search
      :title="t('admin.contacts.none.title')"
      :text="noneText"
    >
      <AdminButton
        :label="t('admin.applications.none.all')"
        @click="showAll"
      />
    </AdminEmpty>
    <template v-else>
      <AdminTable
        :label="t('admin.menu.contacts')"
        :columns="columns"
        :rows="rows"
        :to="row => `/admin/contacts/${row.id}`"
        :open-label="row => t('admin.contacts.open', { name: `${row.firstName} ${row.lastName}` })"
      >
        <template #person="{ row }">
          <b>{{ row.firstName }} {{ row.lastName }}</b><small v-if="row.role">{{ row.role }}</small>
        </template>
        <template #company="{ row }">
          {{ row.company }}
        </template>
        <template #status="{ row }">
          <AdminChip
            v-if="row.status"
            :look="STATUS_LOOKS[row.status]"
            :label="t(`admin.applications.status.${row.status}`)"
          />
          <template v-else>
            {{ t('admin.contacts.noApplication') }}
          </template>
        </template>
        <template #mail="{ row }">
          {{ lastMailText(row, words) }}
        </template>
        <template #next="{ row }">
          {{ row.status ? nextActionText({ ...row, status: row.status }, words) : t('admin.applications.noAction') }}
        </template>
      </AdminTable>
      <AdminPager
        :text="t('admin.contacts.shown', { shown: rows.length, total: shownTotal }, rows.length)"
        :next-label="t('admin.contacts.next')"
        :has-next="!!data?.next"
        :more="more"
      />
    </template>
    <AdminQuickAdd
      v-if="isPhone"
      ref="quickAdd"
      v-model="values"
      :fields="fields"
      :failure="contactFailure"
      :run="add"
    />
  </AdminPage>
</template>

<style lang="scss" scoped>
.admin .contacts__added:not(.admin-hidden) {
  margin-bottom: 0.625rem;
  color: var(--admin-success);
  font-size: 0.84375rem;
  font-weight: 600;
}
</style>
