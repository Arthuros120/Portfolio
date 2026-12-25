<script setup lang="ts">
import type { LetterDraft } from '#shared/admin/letterRows'
import { LETTER_BOUNDS } from '#shared/admin/letterRows'
import { LANGUAGES, LETTER_PARTS } from '#shared/admin/vocabulary'

// What he writes in a letter (Spec 26; mockup V2 board AdminLettre). The company, the job and the person are those of the
// application: they change there.
defineProps<{
  company: string
  jobTitle: string
  recipient: string[]
  hasPerson: boolean
}>()
/** Changed in place, as he types. */
const draft = defineModel<LetterDraft>('draft', { required: true })
const { t } = useI18n()

/** The lines of each paragraph on the board: “Parcours” is the long one. */
const ROWS = { opening: 3, path: 14, motivation: 3, closing: 2 }
const styles = [{ value: 'site' as const, label: t('admin.letters.editor.site') }, { value: 'plain' as const, label: t('admin.letters.style.plain') }]
const languages = LANGUAGES.map(value => ({ value, label: t(`admin.letters.language.${value}`) }))

/** The field he was in last, where a fact goes. */
let lastField: HTMLTextAreaElement | undefined
const motivation = LETTER_PARTS.indexOf('motivation')
const root = useTemplateRef('root')

/**
 * Remembers the paragraph he is in.
 * @param event The focus.
 */
function remember(event: FocusEvent) {
  if (event.target instanceof HTMLTextAreaElement) lastField = event.target
}

/**
 * Puts a text where his cursor is, or at the end of the motivation when he was in no paragraph.
 * @param text The text.
 * @returns False when the paragraph has no room left for it.
 */
function insert(text: string): boolean {
  const field = lastField ?? root.value!.querySelectorAll('textarea')[motivation]!
  const { selectionStart: start, selectionEnd: end, value, maxLength } = field
  const added = `${/\S$/.test(value.slice(0, start)) ? ' ' : ''}${text}`
  if (value.length - (end - start) + added.length > maxLength) return false
  field.setRangeText(added, start, end, 'end')
  field.dispatchEvent(new Event('input', { bubbles: true }))
  field.focus()
  return true
}
defineExpose({ insert })
</script>

<template>
  <div
    ref="root"
    @focusin="remember"
  >
    <div class="fields__pair">
      <AdminField
        :model-value="company"
        readonly
        :label="t('admin.letters.editor.company')"
      />
      <AdminField
        :model-value="jobTitle"
        readonly
        :label="t('admin.letters.editor.job')"
      />
    </div>
    <AdminField
      :model-value="recipient.slice(0, hasPerson ? 2 : undefined).join(', ')"
      readonly
      :label="t('admin.letters.editor.recipient')"
      :hint="t(`admin.letters.editor.${hasPerson ? 'recipientHint' : 'noRecipientHint'}`)"
    />
    <div class="fields__pair">
      <div class="fields__choice">
        <span>{{ t('admin.letters.column.style') }}</span>
        <span><AdminSegment
          v-model="draft.style"
          :label="t('admin.letters.column.style')"
          :options="styles"
        /></span>
      </div>
      <div class="fields__choice">
        <span>{{ t('admin.letters.column.language') }}</span>
        <span><AdminSegment
          v-model="draft.language"
          :label="t('admin.letters.column.language')"
          :options="languages"
        /></span>
      </div>
    </div>
    <AdminField
      v-model="draft.subject"
      :lang="draft.language"
      :label="t('admin.letters.editor.subject')"
      :limit="LETTER_BOUNDS.subject"
      always-counted
    />
    <AdminField
      v-model="draft.greeting"
      :lang="draft.language"
      :label="t('admin.letters.editor.greeting')"
      :limit="LETTER_BOUNDS.greeting"
    />
    <AdminField
      v-for="(part, index) in LETTER_PARTS"
      :key="part"
      v-model="draft.paragraphs[index]"
      :lang="draft.language"
      :label="t(`admin.letters.part.${part}`)"
      :hint="part === 'opening' || part === 'motivation' ? t(`admin.letters.editor.hint.${part}`) : undefined"
      :placeholder="part === 'motivation' ? t('admin.letters.editor.motivation') : undefined"
      :rows="ROWS[part]"
      :limit="LETTER_BOUNDS.paragraph"
    />
    <AdminField
      v-model="draft.closing"
      :lang="draft.language"
      :label="t('admin.letters.editor.closing')"
      :rows="2"
      :limit="LETTER_BOUNDS.closing"
    />
  </div>
</template>

<style lang="scss" scoped>
.fields__pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 0.625rem;

  @media (width <= 43.75rem) {
    grid-template-columns: minmax(0, 1fr);
  }
}

.fields__choice {
  display: grid;
  gap: 0.25rem;
  align-content: start;
  margin: 0 0 0.75rem;
  color: var(--ui-text-highlighted);
  font-size: 0.8125rem;
  line-height: 1.5;

  > span:first-child {
    font-weight: 600;
  }
}
</style>
