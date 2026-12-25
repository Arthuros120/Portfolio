<script setup lang="ts">
import { CONTACT_BOUNDS } from '#shared/admin/contactRows'
import type { ContactSheet } from '#shared/admin/contactRows'

// Who the person is, and where they stand (Spec 22; mockup V2 board AdminContact).
const props = defineProps<{ sheet: ContactSheet }>()
const emit = defineEmits<{ edit: [] }>()
const words = useAdminDate()
const { t, day } = words
const next = computed(() => {
  const latest = props.sheet.applications[0]
  return latest?.nextAction ? datedActionText(latest.nextAction, latest.nextActionAt, day, 'admin.applications.sheet.action', words) : t('admin.applications.noAction')
})
</script>

<template>
  <AdminPanel
    icon="users"
    :title="t('admin.contacts.sheet.person')"
  >
    <template #action>
      <button
        type="button"
        class="admin-link person__edit"
        @click="emit('edit')"
      >
        {{ t('admin.modify') }}
      </button>
    </template>
    <dl class="admin-facts">
      <template v-if="sheet.role">
        <dt>{{ t('admin.contacts.field.role') }}</dt>
        <dd>{{ sheet.role }}</dd>
      </template>
      <dt>{{ t('admin.contacts.field.company') }}</dt>
      <dd>{{ sheet.company }}</dd>
      <dt>{{ t('admin.contacts.sheet.applications', sheet.applications.length || 1) }}</dt>
      <dd v-if="!sheet.applications.length">
        {{ t('admin.contacts.sheet.noApplication') }}
      </dd>
      <dd
        v-for="application in sheet.applications"
        :key="application.id"
        class="person__application"
      >
        <NuxtLink :to="`/admin/candidatures/${application.id}`">{{ application.jobTitle }}</NuxtLink> ·
        {{ application.sentAt ? t('admin.contacts.sheet.sentOn', { day: day(application.sentAt) }) : t('admin.contacts.sheet.notSent') }}
      </dd>
      <dt>{{ t('admin.contacts.field.email') }}</dt>
      <dd>{{ sheet.email }}</dd>
      <dt>{{ t('admin.contacts.field.language') }}</dt>
      <dd>{{ t(`admin.contacts.language.${sheet.language}`) }}</dd>
      <dt>{{ t('admin.contacts.field.source') }}</dt>
      <dd>{{ sheet.source }}</dd>
      <dt>{{ t('admin.applications.sheet.next') }}</dt>
      <dd>{{ next }}</dd>
    </dl>
    <AdminNotes
      :path="`contacts/${sheet.id}`"
      :text="sheet.notes"
      :limit="CONTACT_BOUNDS.notes"
    />
  </AdminPanel>
</template>

<style lang="scss" scoped>
.admin .person__edit {
  font-size: 0.8125rem;
  font-weight: 400;
}

.person__application {
  grid-column: 2;
}
</style>
