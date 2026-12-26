<script setup lang="ts">
import type { ApplicationList, ApplicationRow } from '#shared/admin/applicationRows'
import type { OpenedLetter } from '#shared/admin/letterRows'

// The application of a new letter, or of the copy of one (Spec 26): only those without a letter are offered, since an
// application has one at most.
const open = defineModel<boolean>('open', { required: true })
const props = defineProps<{
  /** The letter to copy; without it, the new one starts from the base paragraphs. */
  source?: Pick<OpenedLetter, 'id' | 'company'>
}>()
const { t } = useI18n()
const words = useAdminDate()
const { request } = useAdminArea()

const typed = ref('')
const search = useSettled(typed)
const found = shallowRef<ApplicationRow[] | null>(null)
const failure = ref('')
const isPending = ref(false)

/** Searches the applications; only the answer to the last words counts. */
async function find() {
  const asked = search.value.trim()
  try {
    const { rows } = await request<ApplicationList>('applications', { query: { letter: 'none', search: asked || undefined } })
    if (asked !== search.value.trim()) return
    // A few are enough: the search finds the others.
    found.value = rows.slice(0, 5)
    failure.value = ''
  }
  catch {
    failure.value = t('admin.letters.choosing.unread')
  }
}
watch(search, find)
watch(open, (isOpen) => {
  if (!isOpen) return
  failure.value = ''
  found.value = null
  typed.value = ''
  if (search.value) search.value = ''
  else find()
})

/**
 * Creates the letter, then opens it.
 * @param application Its application.
 */
async function choose(application: ApplicationRow) {
  isPending.value = true
  failure.value = ''
  try {
    const { id } = await request<{ id: string }>(props.source ? `letters/${props.source.id}/duplicate` : 'letters', { method: 'POST', body: { applicationId: application.id } })
    open.value = false
    await navigateTo(`/admin/lettres/${id}`)
  }
  catch (error) {
    failure.value = letterFailure(error, t)
  }
  isPending.value = false
}
</script>

<template>
  <AdminDialog
    v-model:open="open"
    :title="source ? t('admin.letters.choosing.copyTitle', { company: source.company }) : t('admin.letters.choosing.title')"
  >
    <p class="choices__text">
      {{ t(`admin.letters.choosing.${source ? 'copyText' : 'text'}`) }}
    </p>
    <AdminField
      v-model="typed"
      type="search"
      autocomplete="off"
      :label="t('admin.letters.choosing.search')"
      :placeholder="t('admin.applications.searchHint')"
      :limit="120"
    />
    <ul
      v-if="found?.length"
      class="choices"
      :aria-label="t('admin.letters.choosing.list')"
    >
      <AdminRow
        v-for="application in found"
        :key="application.id"
        :title="application.jobTitle"
        :text="positionText(application, words)"
      >
        <AdminButton
          small
          :label="t('admin.letters.choosing.choose')"
          :aria-label="t('admin.letters.choosing.chooseFor', { job: application.jobTitle, company: application.company })"
          :pending="isPending"
          @click="choose(application)"
        />
      </AdminRow>
    </ul>
    <p
      v-else-if="found"
      role="status"
    >
      {{ t('admin.letters.choosing.none') }}
      <NuxtLink to="/admin/candidatures">{{ t('admin.letters.choosing.applications') }}</NuxtLink>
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
.admin .choices__text {
  margin-bottom: 0.75rem;
}

.admin .choices {
  margin: 0 0 1rem;
  padding: 0;
  list-style: none;
}
</style>
