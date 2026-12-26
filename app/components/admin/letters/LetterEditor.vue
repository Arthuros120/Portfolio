<script setup lang="ts">
import { letterMoment } from '#shared/admin/letterDocument'
import { letterIssues } from '#shared/admin/letterIssues'
import type { LetterStanding, OpenedLetter } from '#shared/admin/letterRows'
import { LETTER_PARTS } from '#shared/admin/vocabulary'
import { inLine } from '#shared/cv/words'

// A letter and its real page, side by side (Spec 26; mockup V2 board AdminLettre). On a phone, the page then the checks
// come after the fields and the facts (board AdminLettreMobile).
const { letter } = defineProps<{ letter: OpenedLetter }>()
const emit = defineEmits<{ reload: [] }>()
const words = useAdminDate()
const { t } = words
const { request } = useAdminArea()
const isPhone = useIsPhone()
const { draft, standing, hasFailed, isStale, flush, save, discard } = useLetterEditor(letter)

const sender = computed(() => letter.sender[draft.language])
const date = computed(() => letterMoment(standing.value, new Date()))
const isReviewed = ref(letter.reviewed)
const room = shallowRef({ extraLines: 0, linesLeft: 0 })
const issues = computed(() => letterIssues({ ...draft, recipient: standing.value.recipient, draftedByModel: letter.draftedByModel, reviewed: isReviewed.value }, room.value.extraLines))
const length = computed(() => draft.paragraphs.join('').length)
const fields = useTemplateRef('fields')

const isPrinting = ref(false)
const failure = ref('')
/** Saves what is left to save, marks the letter as exported and opens its print view. */
async function print() {
  isPrinting.value = true
  failure.value = ''
  try {
    await flush()
    standing.value = await request<LetterStanding>(`letters/${letter.id}/export`, { method: 'POST' })
    await navigateTo(`/admin/lettres/${letter.id}/imprimer`)
  }
  catch (error) {
    // A save that failed is already said above the fields.
    if (!hasFailed.value && !(error instanceof PasskeyDismissed)) failure.value = t('admin.letters.checks.failure')
  }
  isPrinting.value = false
}

/**
 * Notes that he read the draft of the model, or not yet. What he corrected is saved first.
 * @param reviewed Whether he did.
 */
async function review(reviewed: boolean) {
  isReviewed.value = reviewed
  failure.value = ''
  try {
    await flush()
    await request(`letters/${letter.id}/reviewed`, { method: 'PUT', body: { reviewed, readAt: standing.value.updatedAt } })
  }
  catch {
    isReviewed.value = !reviewed
    if (!hasFailed.value) failure.value = t('admin.letters.checks.reviewFailure')
  }
}

const isDrafting = ref(false)
/**
 * Has the model write the subject and the paragraphs, then reads the letter again.
 * @param offer The text of the offer.
 */
async function writeDraft(offer: string) {
  await flush()
  await request(`letters/${letter.id}/draft`, { method: 'POST', body: { offer, readAt: standing.value.updatedAt } })
  reload()
}

const isCopying = ref(false)
const isSending = ref(false)
const isRemoving = ref(false)
const sentOn = ref(dayField())
/** Notes the day he sent the letter. */
async function markSent() {
  standing.value = await request<LetterStanding>(`letters/${letter.id}/sent`, { method: 'POST', body: { sentAt: momentOf(sentOn.value) } })
}

/** Reads the letter again, without what could not be saved. */
function reload() {
  discard()
  emit('reload')
}

/** Deletes the letter, then goes back to the list. */
async function remove() {
  await request(`letters/${letter.id}`, { method: 'DELETE' })
  discard()
  await navigateTo('/admin/lettres')
}
</script>

<template>
  <AdminPage
    is-sheet
    :title="t('admin.letters.editor.titleFor', { company: letter.company })"
  >
    <template #actions>
      <AdminButton
        icon="copy"
        :label="t('admin.letters.column.duplicate')"
        @click="isCopying = true"
      />
      <AdminButton
        icon="trash-2"
        :label="t('admin.letters.removing.open')"
        @click="isRemoving = true"
      />
    </template>
    <template #lead>
      <NuxtLink to="/admin/lettres">{{ t('admin.menu.letters') }}</NuxtLink>
      / <NuxtLink
        class="editor__application"
        :to="`/admin/candidatures/${letter.applicationId}`"
      >{{ letter.company }}, {{ inLine(letter.jobTitle) }}</NuxtLink>
      &nbsp;<AdminChip
        :look="LETTER_LOOKS[standing.state]"
        :label="t(`admin.letters.state.${standing.state}`)"
      />
      {{ ' ' }}<span class="editor__saved">{{ hasFailed ? t('admin.letters.editor.unsaved') : savedText(standing, words) }}</span>
    </template>
    <div class="editor">
      <div class="admin-card editor__form">
        <div
          v-if="hasFailed"
          class="editor__failure"
        >
          <AdminMessage :text="t(`admin.letters.editor.${isStale ? 'stale' : 'failure'}`)" />
          <AdminButton
            small
            :label="t(isStale ? 'admin.letters.editor.reload' : 'admin.retry')"
            @click="isStale ? reload() : save()"
          />
        </div>
        <p
          v-if="letter.draftedByModel && !isReviewed"
          class="admin-banner"
        >
          <AdminIcon name="sparkles" />
          <span>{{ t('admin.letters.drafting.banner') }}</span>
        </p>
        <LetterFields
          ref="fields"
          :draft="draft"
          :company="letter.company"
          :job-title="letter.jobTitle"
          :recipient="standing.recipient"
          :has-person="!!letter.contactId"
        />
        <LetterChecks
          v-if="!isPhone"
          v-bind="{ issues, length, linesLeft: room.linesLeft, isPrinting, failure, isDrafted: letter.draftedByModel }"
          :reviewed="isReviewed"
          @update:reviewed="review"
          @print="print"
        >
          <template #before>
            <AdminButton
              v-if="letter.drafting && standing.state === 'draft'"
              icon="sparkles"
              :label="t('admin.letters.drafting.title')"
              @click="isDrafting = true"
            />
          </template>
          <AdminButton
            v-if="standing.state === 'exported'"
            icon="check"
            :label="t('admin.letters.sending.open')"
            @click="isSending = true"
          />
        </LetterChecks>
      </div>
      <div class="editor__side">
        <LetterPreview
          class="editor__preview"
          :letter="draft"
          :recipient="standing.recipient"
          :sender="sender"
          :date="date"
          @measured="measured => room = measured"
        />
        <LetterFacts
          :facts="letter.facts[draft.language]"
          :insert="text => fields!.insert(text)"
        />
      </div>
      <section
        v-if="isPhone"
        class="admin-card editor__form"
        :aria-label="t('admin.letters.checks.title')"
      >
        <LetterChecks
          v-bind="{ issues, length, linesLeft: room.linesLeft, isPrinting, failure, isDrafted: letter.draftedByModel }"
          :reviewed="isReviewed"
          @update:reviewed="review"
          @print="print"
        >
          <template #before>
            <AdminButton
              v-if="letter.drafting && standing.state === 'draft'"
              icon="sparkles"
              :label="t('admin.letters.drafting.title')"
              @click="isDrafting = true"
            />
          </template>
          <AdminButton
            v-if="standing.state === 'exported'"
            icon="check"
            :label="t('admin.letters.sending.open')"
            @click="isSending = true"
          />
        </LetterChecks>
      </section>
    </div>
    <LetterDrafting
      v-if="letter.drafting"
      v-model:open="isDrafting"
      :drafting="letter.drafting"
      :person="letter.contactId ? standing.recipient[0]! : ''"
      :is-written="!!draft.paragraphs[LETTER_PARTS.indexOf('motivation')]?.trim()"
      :run="writeDraft"
    />
    <LetterApplication
      v-model:open="isCopying"
      :source="letter"
    />
    <AdminConfirm
      v-model:open="isSending"
      icon="check"
      :title="t('admin.letters.sending.title')"
      :action="t('admin.letters.sending.action')"
      :failure="t('admin.letters.sending.failure')"
      :run="markSent"
    >
      <p class="editor__text">
        {{ t('admin.letters.sending.text') }}
      </p>
      <AdminField
        v-model="sentOn"
        type="date"
        required
        :max="dayField()"
        :label="t('admin.letters.sending.day')"
      />
    </AdminConfirm>
    <AdminConfirm
      v-model:open="isRemoving"
      icon="trash-2"
      :title="t('admin.letters.removing.title')"
      :action="t('admin.letters.removing.action')"
      :failure="t('admin.letters.removing.failure')"
      :run="remove"
    >
      <p>{{ t('admin.letters.removing.text', { company: letter.company }) }}</p>
    </AdminConfirm>
  </AdminPage>
</template>

<style lang="scss" scoped>
.editor {
  display: grid;
  grid-template-columns: minmax(0, 27.5rem) minmax(0, 1fr);
  gap: 0.75rem;
  align-items: start;

  @media (width <= 62rem) {
    grid-template-columns: minmax(0, 1fr);
  }
}

.editor__form {
  padding: 0.875rem 1rem 1rem;
}

.editor__side {
  display: grid;
  gap: 0.75rem;
}

// The facts serve while he writes: on a phone they come before the page.
@media (width <= 43.75rem) {
  .editor__preview {
    order: 1;
  }
}

// Seen wherever he is in the fields: what he types is not saved.
.editor__failure {
  position: sticky;
  z-index: 1;
  top: 0.5rem;
  display: flex;
  gap: 0.5rem;
  align-items: center;
  margin: 0 0 0.75rem;
  background: var(--ui-bg);
}

.admin .editor__failure :deep(.admin-message) {
  flex: 1;
  margin: 0;
}

.admin .editor__application {
  color: inherit;
  font-weight: inherit;
}

.editor__saved {
  margin-left: 0.375rem;
}

.admin .editor__text {
  margin-bottom: 0.875rem;
}
</style>
