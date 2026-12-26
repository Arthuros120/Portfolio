<script setup lang="ts">
import { MAIL_BOUNDS } from '#shared/admin/mails'
import type { Composer, MailDraft, MailPreview } from '#shared/admin/mails'
import { LANGUAGES, MAIL_TEMPLATES } from '#shared/admin/vocabulary'
import { CV_FILES } from '#shared/cv/files'
import type { CvFileId } from '#shared/cv/files'

// What he chooses and types (mockup V2 boards AdminMail and AdminMailMobile). The answer to an offer adds its CV, and
// thanks the day of the conversation: no other template needs them.
const contactId = defineModel<string>('contactId', { required: true })
const draft = defineModel<MailDraft>('draft', { required: true })
const props = defineProps<{ people: Composer['people'], letter: Composer['letter'], preview: MailPreview | null, hasFailed: boolean }>()
const emit = defineEmits<{ retry: [] }>()
const { t } = useI18n()
const isPhone = useIsPhone()

/**
 * Writes a person as the head of an e-mail does.
 * @param person The person.
 * @param person.name The name.
 * @param person.email The address.
 * @returns “Camille Martin <camille.martin@entreprise-a.example>”.
 */
const recipient = ({ name, email }: Composer['people'][number]) => `${name} <${email}>`

const person = computed(() => props.people.find(({ id }) => id === contactId.value)!)
const hasBrief = computed(() => draft.value.template === 'application' || draft.value.template === 'first-contact')
const cvFile = computed({ get: () => draft.value.cvFile ?? '', set: id => (draft.value.cvFile = id as CvFileId || null) })
const metOn = computed({ get: () => draft.value.metOn ?? '', set: day => (draft.value.metOn = day || null) })
/** The message once the text of the letter is in it: nothing he typed is lost, and nothing is copied twice. */
const withLetter = computed(() => {
  const { message } = draft.value
  const text = props.letter?.message ?? ''
  return message.includes(text) ? message : [message.trim(), text].filter(Boolean).join('\n\n')
})
const refusal = computed(() => props.letter?.refusal ?? (withLetter.value.length > MAIL_BOUNDS.message ? 'tooLong' : null))

/** Copies the text of the letter under the message, in its language. */
function copyLetter() {
  if (!props.letter || refusal.value) return
  draft.value.message = withLetter.value
  draft.value.language = props.letter.language
}
</script>

<template>
  <AdminSelect
    v-if="people.length > 1"
    v-model="contactId"
    :label="t('admin.mails.to')"
    :options="people.map(one => ({ value: one.id, label: recipient(one) }))"
  />
  <AdminField
    v-else
    readonly
    :model-value="recipient(person)"
    :label="t('admin.mails.to')"
  />
  <AdminField
    group
    :label="t('admin.mails.template')"
  >
    <span>
      <AdminSegment
        v-model="draft.template"
        :look="isPhone ? 'rows' : undefined"
        :class="{ fields__wide: isPhone }"
        :label="t('admin.mails.template')"
        :options="MAIL_TEMPLATES.map(value => ({ value, label: t(`admin.contacts.mail.${value}`) }))"
      />
    </span>
  </AdminField>
  <AdminField
    group
    :label="t('admin.mails.language')"
  >
    <span>
      <AdminSegment
        v-model="draft.language"
        :label="t('admin.mails.language')"
        :options="LANGUAGES.map(value => ({ value, label: t(`admin.mails.languages.${value}`) }))"
      />
    </span>
    <small
      v-if="draft.language === person.language"
      class="fields__hint"
    >{{ t('admin.mails.languageHint') }}</small>
  </AdminField>
  <AdminField
    v-model="draft.subject"
    :label="t('admin.mails.subject')"
    :limit="MAIL_BOUNDS.subject"
  />
  <AdminField
    v-model="draft.preheader"
    :rows="2"
    :label="t('admin.mails.preheader')"
    :limit="MAIL_BOUNDS.preheader"
  />
  <AdminField
    v-model="draft.message"
    :rows="11"
    :label="t('admin.mails.message')"
    :hint="t('admin.mails.messageHint')"
    :limit="MAIL_BOUNDS.message"
    :error="hasFailed ? t('admin.failed.save') : undefined"
    retryable
    @retry="emit('retry')"
  />
  <div
    v-if="letter && (draft.template === 'application' || draft.template === 'first-contact')"
    class="fields__letter"
  >
    <AdminButton
      small
      icon="pen-line"
      :aria-disabled="!!refusal"
      :aria-describedby="refusal ? 'letter-refusal' : undefined"
      :label="t('admin.mails.letter.copy')"
      @click="copyLetter"
    />
    <small
      v-if="refusal"
      id="letter-refusal"
      class="fields__hint"
    >{{ t(`admin.mails.letter.${refusal}`) }} <NuxtLink :to="`/admin/lettres/${letter.id}`">{{ t('admin.letters.open') }}</NuxtLink></small>
  </div>
  <AdminSelect
    v-if="draft.template === 'application'"
    v-model="cvFile"
    :label="t('admin.mails.cv')"
    :options="CV_FILES.filter(({ locale }) => locale === draft.language).map(({ id }) => ({ value: id, label: cvText(id, t) }))"
  />
  <AdminField
    v-if="draft.template === 'thank-you'"
    v-model="metOn"
    type="date"
    :max="dayField()"
    :label="t('admin.mails.metOn')"
    :hint="t('admin.mails.metOnHint')"
  />
  <AdminField
    v-if="hasBrief"
    group
    class="fields__brief"
    :label="t('admin.mails.brief')"
    :hint="t('admin.mails.briefHint')"
  >
    <div
      v-if="draft.brief && preview"
      class="fields__box"
    >
      <span
        v-for="fact in preview.facts"
        :key="fact.value"
        class="fields__fact"
      >
        {{ fact.value }}
        <span class="fields__file">{{ fact.file }}</span>
      </span>
    </div>
    <label
      v-if="draft.template === 'application'"
      class="fields__toggle"
    >
      <input
        v-model="draft.brief"
        type="checkbox"
      >
      {{ t('admin.mails.briefShown') }}
    </label>
  </AdminField>
</template>

<style lang="scss" scoped>
.fields__wide {
  width: 100%;
}

.fields__hint {
  color: var(--ui-text-muted);
  font-size: 0.75rem;
}

.fields__letter {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem 0.625rem;
  align-items: center;
  margin-bottom: 0.75rem;
}

.fields__brief {
  margin-bottom: 0.875rem;
}

.fields__box {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--ui-border-accented);
  border-radius: 0.5rem;
  background: var(--ui-bg-elevated);
  font-size: 0.875rem;
  line-height: 1.5;
}

.fields__fact {
  display: flex;
  gap: 0.625rem;
  align-items: baseline;
  justify-content: space-between;

  & + & {
    margin-top: 0.3125rem;
  }
}

.fields__file {
  flex: none;
  padding: 0 0.3125rem;
  border: 1px solid var(--ui-border-accented);
  border-radius: 0.25rem;
  background: var(--ui-bg);
  color: var(--ui-text-muted);
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  line-height: 1rem;
}

.fields__toggle {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  min-height: 2.75rem;
}
</style>
