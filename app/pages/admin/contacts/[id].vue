<script setup lang="ts">
import type { ContactExport, ContactSheet } from '#shared/admin/contactRows'

// Everything about one person (Specs 21 and 22; mockup V2 boards AdminContact and AdminContactMobile).
const { id } = defineProps<{ id: string }>()
const words = useAdminDate()
const { t, day } = words
const { request } = useAdminArea()
const { data: sheet, state, isUnknown, load } = useAdminData<ContactSheet>(() => `contacts/${encodeURIComponent(id)}`)
const name = computed(() => sheet.value ? `${sheet.value.firstName} ${sheet.value.lastName}` : '')
const latest = computed(() => sheet.value?.applications[0])
// An e-mail belongs to an application: somebody met without one has none to write from.
const composer = computed(() => latest.value && composerPath(latest.value.id, id))
const { isOpening, hasOpeningFailed, openLetter } = useLetterOpening(() => latest.value)
defineShortcuts({ e: () => void (composer.value && navigateTo(composer.value)), l: () => void openLetter() })
const lines = computed(() => sheet.value ? historyLines(sheet.value, new Date(), words) : [])

const isEditing = ref(false)
const isRemoving = ref(false)
const isExporting = ref(false)
const hasExportFailed = ref(false)

/** Downloads everything kept on the person, after a check of the passkey. */
async function exportAll() {
  isExporting.value = true
  hasExportFailed.value = false
  try {
    downloadJson(exportName(sheet.value!), await request<ContactExport>(`contacts/${id}/export`))
  }
  catch (error) {
    hasExportFailed.value = !(error instanceof PasskeyDismissed)
  }
  isExporting.value = false
}

/** Deletes the person, then goes back to the book. */
async function remove() {
  await request(`contacts/${id}`, { method: 'DELETE' })
  await navigateTo('/admin/contacts')
}
</script>

<template>
  <AdminUnknown v-if="isUnknown" />
  <AdminPage
    v-else
    is-sheet
    :title="name || t('admin.contacts.sheet.title')"
    :what="t('admin.contacts.sheet.what')"
    :state="state"
    @retry="load"
  >
    <template
      v-if="sheet"
      #actions
    >
      <AdminButton
        v-if="composer"
        look="primary"
        icon="mail"
        shortcut="E"
        :to="composer"
        :label="t('admin.write')"
      />
      <AdminButton
        v-if="latest"
        icon="pen-line"
        shortcut="L"
        :pending="isOpening"
        :label="t('admin.applications.sheet.letter')"
        @click="openLetter"
      />
      <AdminButton
        icon="download"
        :label="t('admin.contacts.sheet.export')"
        :pending="isExporting"
        @click="exportAll"
      />
      <AdminButton
        icon="trash-2"
        :label="t('admin.contacts.sheet.remove')"
        @click="isRemoving = true"
      />
    </template>
    <template #lead>
      <NuxtLink to="/admin/contacts">{{ t('admin.menu.contacts') }}</NuxtLink>
      <template v-if="sheet">
        / {{ name }}
        <template v-if="latest">
          &nbsp;<AdminChip
            :look="STATUS_LOOKS[latest.status]"
            :label="t(`admin.applications.status.${latest.status}`)"
          />
        </template>
      </template>
    </template>
    <template #skeleton>
      <div class="admin-columns">
        <AdminSkeleton
          v-for="panel in 2"
          :key="panel"
          :rows="5"
          :toolbar="false"
        />
      </div>
    </template>
    <template v-if="sheet">
      <AdminMessage
        v-if="hasOpeningFailed"
        :text="t('admin.letters.choosing.failure')"
      />
      <AdminMessage
        v-if="hasExportFailed"
        :text="t('admin.contacts.sheet.exportFailed')"
      />
      <div class="admin-columns">
        <ContactPerson
          :sheet="sheet"
          @edit="isEditing = true"
        />
        <AdminTrail
          icon="mail"
          :title="t('admin.contacts.sheet.history')"
          :end="t('admin.contacts.sheet.retention', { day: day(sheet.deletedOn) })"
          :lines="lines"
        >
          <template #action="{ line }">
            <AdminButton
              v-if="line.compose"
              small
              icon="send"
              :to="line.compose"
              :label="t('admin.applications.step.prepare')"
            />
            <AdminButton
              v-else
              small
              icon="briefcase"
              :to="line.to"
              :label="t('admin.contacts.sheet.openApplication')"
            />
          </template>
        </AdminTrail>
      </div>
      <ContactEdit
        v-model:open="isEditing"
        :sheet="sheet"
        @saved="load"
      />
      <AdminConfirm
        v-model:open="isRemoving"
        icon="trash-2"
        :title="t('admin.contacts.removing.title')"
        :action="t('admin.contacts.removing.action')"
        :failure="t('admin.contacts.removing.failure')"
        :run="remove"
      >
        <p>{{ t('admin.contacts.removing.text', { name }) }}</p>
      </AdminConfirm>
    </template>
  </AdminPage>
</template>
