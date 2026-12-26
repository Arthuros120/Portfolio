<script setup lang="ts">
import type { ApplicationSheet } from '#shared/admin/applicationRows'

// How an application left, with which documents, and its people (Spec 28; mockup V2 board AdminCandidature).
const props = defineProps<{ sheet: ApplicationSheet }>()
const emit = defineEmits<{ people: [] }>()
const { t, day } = useAdminDate()

const sending = computed(() => {
  const { sentAt, sentVia } = props.sheet
  if (!sentAt) return t('admin.applications.sheet.notSent')
  return sentVia ? t('admin.applications.sheet.sentBy', { way: t(`admin.applications.wayName.${sentVia}`), day: day(sentAt) }) : t('admin.applications.sheet.added', { day: day(sentAt) })
})
const cv = computed(() => {
  const { cvFile, cvBuiltOn } = props.sheet
  if (!cvFile) return t('admin.applications.sheet.none')
  return cvBuiltOn ? t('admin.applications.sheet.cvBuilt', { cv: cvText(cvFile, t), day: day(cvBuiltOn) }) : cvText(cvFile, t)
})
const letter = computed(() => {
  const { letter } = props.sheet
  return letter ? `${t(`admin.applications.sheet.letterState.${letter.state}`)}, ${t(`admin.applications.sheet.letterStyle.${letter.style}`)}` : t('admin.applications.sheet.noLetter')
})
</script>

<template>
  <AdminPanel
    icon="file-text"
    :title="t('admin.applications.sheet.sending')"
  >
    <template #action>
      <button
        type="button"
        class="admin-link sending__edit"
        @click="emit('people')"
      >
        {{ t('admin.applications.peopling.open') }}
      </button>
    </template>
    <dl class="admin-facts">
      <dt>{{ t('admin.applications.sheet.by') }}</dt>
      <dd>{{ sending }}</dd>
      <dt>{{ t('admin.applications.sheet.cv') }}</dt>
      <dd>{{ cv }}</dd>
      <dt>{{ t('admin.applications.sheet.letter') }}</dt>
      <dd>
        {{ letter }}<template v-if="sheet.letter">
          · <NuxtLink :to="`/admin/lettres/${sheet.letter.id}`">{{ t('admin.letters.open') }}</NuxtLink>
        </template>
      </dd>
      <dt>{{ t('admin.applications.sheet.people', sheet.people.length || 1) }}</dt>
      <dd v-if="!sheet.people.length">
        {{ t('admin.applications.sheet.none') }}
      </dd>
      <dd
        v-for="person in sheet.people"
        :key="person.id"
        class="sending__person"
      >
        <NuxtLink :to="`/admin/contacts/${person.id}`">{{ person.name }}</NuxtLink>{{ person.role ? `, ${person.role.charAt(0).toLowerCase()}${person.role.slice(1)}` : '' }}
      </dd>
    </dl>
  </AdminPanel>
</template>

<style lang="scss" scoped>
.admin .sending__edit {
  font-size: 0.8125rem;
  font-weight: 400;
}

.sending__person {
  grid-column: 2;
}
</style>
