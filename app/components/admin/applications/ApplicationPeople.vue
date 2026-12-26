<script setup lang="ts">
import type { ApplicationSheet } from '#shared/admin/applicationRows'
import type { ContactList, ContactRow } from '#shared/admin/contactRows'

// The people of an application (Spec 28): who is on it, who is the main one, and the book to add somebody from. Each
// change is saved at once.
const open = defineModel<boolean>('open', { required: true })
const props = defineProps<{ sheet: ApplicationSheet }>()
const emit = defineEmits<{ saved: [] }>()
const { t } = useI18n()
const { request } = useAdminArea()

const typed = ref('')
const search = useSettled(typed)
const found = shallowRef<ContactRow[] | null>(null)
const failure = ref('')
const isPending = ref(false)
/** Those of the book who are not on it yet; a few are enough, the search finds the others. */
const others = computed(() => found.value?.filter(({ id }) => !props.sheet.people.some(person => person.id === id)).slice(0, 5) ?? [])

/** Searches the book; only the answer to the last words counts. */
async function find() {
  const words = search.value.trim()
  try {
    const { rows } = await request<ContactList>('contacts', { query: { search: words || undefined } })
    if (words !== search.value.trim()) return
    found.value = rows
    failure.value = ''
  }
  catch {
    failure.value = t('admin.applications.peopling.unread')
  }
}
watch(search, find)
watch(open, (isOpen) => {
  if (!isOpen) return
  failure.value = ''
  // Most often, somebody of the company.
  const company = props.sheet.people.length ? '' : props.sheet.company
  typed.value = company
  if (search.value === company) find()
  else search.value = company
})

/**
 * Changes the people, then reads the application again.
 * @param change The request that changes them.
 */
async function save(change: () => Promise<unknown>) {
  isPending.value = true
  failure.value = ''
  try {
    await change()
    emit('saved')
  }
  catch (error) {
    if (!(error instanceof PasskeyDismissed)) failure.value = t('admin.applications.peopling.failure')
  }
  isPending.value = false
}

/**
 * Puts somebody on the application.
 * @param contactId The person.
 * @param isMain Whether to make them the main one.
 * @returns Once it is saved, or refused.
 */
const put = (contactId: string, isMain = false) => save(() => request(`applications/${props.sheet.id}/people`, { method: 'POST', body: { contactId, isMain } }))

/**
 * Takes somebody off the application.
 * @param contactId The person.
 * @returns Once it is saved, or refused.
 */
const remove = (contactId: string) => save(() => request(`applications/${props.sheet.id}/people/${contactId}`, { method: 'DELETE' }))
</script>

<template>
  <AdminDialog
    v-model:open="open"
    :title="t('admin.applications.peopling.title')"
  >
    <ul
      v-if="sheet.people.length"
      class="people"
      :aria-label="t('admin.applications.peopling.present')"
    >
      <li
        v-for="person in sheet.people"
        :key="person.id"
        class="people__person"
      >
        <span class="people__name"><b>{{ person.name }}</b><small>{{ person.isMain ? t('admin.applications.peopling.main') : person.role }}</small></span>
        <AdminButton
          v-if="!person.isMain"
          small
          :label="t('admin.applications.peopling.makeMain')"
          :aria-label="t('admin.applications.peopling.makeMainOf', { name: person.name })"
          :pending="isPending"
          @click="put(person.id, true)"
        />
        <AdminButton
          small
          :label="t('admin.applications.peopling.remove')"
          :aria-label="t('admin.applications.peopling.removeOf', { name: person.name })"
          :pending="isPending"
          @click="remove(person.id)"
        />
      </li>
    </ul>
    <AdminField
      v-model="typed"
      type="search"
      autocomplete="off"
      :label="t('admin.applications.peopling.search')"
      :limit="120"
    />
    <ul
      v-if="others.length"
      class="people"
      :aria-label="t('admin.menu.contacts')"
    >
      <li
        v-for="contact in others"
        :key="contact.id"
        class="people__person"
      >
        <span class="people__name"><b>{{ contact.firstName }} {{ contact.lastName }}</b><small>{{ [contact.role, contact.company].filter(Boolean).join(' · ') }}</small></span>
        <AdminButton
          small
          icon="plus"
          :label="t('admin.quickAdd.action')"
          :aria-label="t('admin.applications.peopling.add', { name: `${contact.firstName} ${contact.lastName}` })"
          :pending="isPending"
          @click="put(contact.id)"
        />
      </li>
    </ul>
    <p
      v-else-if="found"
      class="people__none"
      role="status"
    >
      {{ t('admin.applications.peopling.none') }}
      <NuxtLink to="/admin/contacts">{{ t('admin.applications.peopling.book') }}</NuxtLink>
    </p>
    <AdminMessage
      v-if="failure"
      :text="failure"
    />
    <AdminButton
      :label="t('admin.close')"
      @click="open = false"
    />
  </AdminDialog>
</template>

<style lang="scss" scoped>
.admin .people {
  margin: 0 0 1rem;
  padding: 0;
  list-style: none;
}

.people__person {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--ui-border);
  font-size: 0.875rem;
}

.people__name {
  flex: 1 1 10rem;
  min-width: 0;
  overflow-wrap: anywhere;

  b {
    display: block;
    color: var(--ui-text-highlighted);
  }

  small {
    color: var(--ui-text-muted);
    font-size: 0.78125rem;
  }
}

.admin .people__none {
  margin: 0 0 1rem;
  font-size: 0.875rem;
}
</style>
