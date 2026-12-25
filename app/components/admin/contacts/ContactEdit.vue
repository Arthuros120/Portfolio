<script setup lang="ts">
import { CONTACT_BOUNDS } from '#shared/admin/contactRows'
import type { ContactSheet } from '#shared/admin/contactRows'
import { LANGUAGES } from '#shared/admin/vocabulary'

// “Modifier”: who the person is, and where the address comes from.
const open = defineModel<boolean>('open', { required: true })
const props = defineProps<{ sheet: ContactSheet }>()
const emit = defineEmits<{ saved: [] }>()
const { t } = useI18n()
const { request } = useAdminArea()

/**
 * Fills the fields with what is saved.
 * @returns The value of each field.
 */
function savedValues() {
  const { firstName, lastName, email, company, role, language, source } = props.sheet
  return { firstName, lastName, email, company, role: role ?? '', language: language as string, source }
}
const form = ref(savedValues())
const failure = ref('')
watch(open, isOpen => isOpen && (form.value = savedValues()))

/** Saves the fields. */
async function save() {
  try {
    await request(`contacts/${props.sheet.id}`, { method: 'PATCH', body: form.value })
  }
  catch (error) {
    failure.value = contactFailure(error, t) ?? t('admin.contacts.editing.failure')
    throw error
  }
  emit('saved')
}
</script>

<template>
  <AdminConfirm
    v-model:open="open"
    icon="check"
    :title="t('admin.contacts.editing.title')"
    :action="t('admin.contacts.editing.action')"
    :failure="failure"
    :run="save"
  >
    <div class="admin-pair">
      <AdminField
        v-model="form.firstName"
        required
        autocomplete="off"
        :label="t('admin.contacts.field.firstName')"
        :limit="CONTACT_BOUNDS.firstName"
      />
      <AdminField
        v-model="form.lastName"
        required
        autocomplete="off"
        :label="t('admin.contacts.field.lastName')"
        :limit="CONTACT_BOUNDS.lastName"
      />
      <AdminField
        v-model="form.role"
        autocomplete="off"
        :label="t('admin.contacts.field.role')"
        :limit="CONTACT_BOUNDS.role"
      />
      <AdminField
        v-model="form.company"
        required
        autocomplete="off"
        :label="t('admin.contacts.field.company')"
        :limit="CONTACT_BOUNDS.company"
      />
    </div>
    <AdminField
      v-model="form.email"
      type="email"
      required
      autocomplete="off"
      :label="t('admin.contacts.field.email')"
      :limit="CONTACT_BOUNDS.email"
    />
    <AdminField
      v-model="form.source"
      required
      autocomplete="off"
      :label="t('admin.contacts.field.source')"
      :hint="t('admin.contacts.editing.sourceHint')"
      :limit="CONTACT_BOUNDS.source"
    />
    <AdminSelect
      v-model="form.language"
      :label="t('admin.contacts.field.language')"
      :options="LANGUAGES.map(language => ({ value: language, label: t(`admin.contacts.language.${language}`) }))"
    />
  </AdminConfirm>
</template>
