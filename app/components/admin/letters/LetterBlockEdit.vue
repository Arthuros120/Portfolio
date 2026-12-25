<script setup lang="ts">
import { LETTER_BOUNDS } from '#shared/admin/letterRows'
import type { LetterPart } from '#shared/admin/letterRows'
import type { Language } from '#shared/admin/contactRows'
import { LANGUAGES, LETTER_PARTS } from '#shared/admin/vocabulary'

// A base paragraph, new or changed (Spec 26, “Starting points”).
const open = defineModel<boolean>('open', { required: true })
const props = defineProps<{ block: LetterBlockDraft }>()
const emit = defineEmits<{ saved: [] }>()
const { t } = useI18n()
const { request } = useAdminArea()

/**
 * Fills the fields with what the dialog is opened on.
 * @returns The value of each field.
 */
function startValues() {
  const { language, part, isDefault, label = '', text = '' } = props.block
  return { language: language as string, part: part as string, isDefault, label, text }
}
const form = ref(startValues())
watch(open, isOpen => isOpen && (form.value = startValues()))

/** Saves the paragraph. */
async function save() {
  const { id } = props.block
  await request(id ? `letter-blocks/${id}` : 'letter-blocks', { method: id ? 'PATCH' : 'POST', body: form.value })
  emit('saved')
}
const languages = computed(() => LANGUAGES.map((language: Language) => ({ value: language, label: t(`admin.contacts.language.${language}`) })))
const parts = computed(() => LETTER_PARTS.map((part: LetterPart) => ({ value: part, label: t(`admin.letters.part.${part}`) })))
</script>

<template>
  <AdminConfirm
    v-model:open="open"
    icon="check"
    :title="t(`admin.letters.blockEditing.${block.id ? 'title' : 'newTitle'}`)"
    :action="t('admin.letters.blockEditing.action')"
    :failure="t('admin.letters.blockEditing.failure')"
    :run="save"
  >
    <div class="admin-pair">
      <AdminSelect
        v-model="form.part"
        :label="t('admin.letters.blockEditing.part')"
        :options="parts"
      />
      <AdminSelect
        v-model="form.language"
        :label="t('admin.letters.blockEditing.language')"
        :options="languages"
      />
    </div>
    <AdminField
      v-model="form.label"
      required
      autocomplete="off"
      :label="t('admin.letters.blockEditing.label')"
      :hint="t('admin.letters.blockEditing.labelHint')"
      :limit="LETTER_BOUNDS.blockLabel"
    />
    <AdminField
      v-model="form.text"
      required
      :rows="7"
      :label="t('admin.letters.blockEditing.text')"
      :hint="t('admin.letters.blockEditing.textHint')"
      :limit="LETTER_BOUNDS.paragraph"
    />
    <label class="edit__default">
      <input
        v-model="form.isDefault"
        type="checkbox"
      >
      {{ t('admin.letters.blockEditing.isDefault') }}
    </label>
  </AdminConfirm>
</template>

<style lang="scss" scoped>
.edit__default {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  min-height: 1.5rem;

  input {
    flex: none;
    width: 1.125rem;
    height: 1.125rem;
    accent-color: var(--ui-primary);
  }
}
</style>
