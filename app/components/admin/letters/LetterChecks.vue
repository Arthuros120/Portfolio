<script setup lang="ts">
import type { LetterIssue } from '#shared/admin/letterIssues'

// What a letter still waits for, and the way to its PDF (Spec 26; mockup V2 board AdminLettre).
const props = defineProps<{
  issues: LetterIssue[]
  /** The characters of the paragraphs. */
  length: number
  /** How many lines are left on the page. */
  linesLeft: number
  isPrinting: boolean
  /** Why the print view did not open. */
  failure: string
  /** Whether the model wrote its first draft: then he says when he has read it. */
  isDrafted: boolean
}>()
const reviewed = defineModel<boolean>('reviewed', { required: true })
const emit = defineEmits<{ print: [] }>()
const { t } = useI18n()

const overflow = computed(() => props.issues.find(issue => issue.kind === 'overflow'))
const others = computed(() => props.issues.filter(issue => issue.kind !== 'overflow'))

/**
 * Names what is missing.
 * @param issue The issue.
 * @returns “La motivation est vide.” or “[pays] est encore à remplir.”
 */
function issueTitle(issue: LetterIssue): string {
  if (issue.kind === 'empty') return t(`admin.letters.checks.empty.${issue.field}`)
  return issue.kind === 'bracket' ? t('admin.letters.checks.bracket', { field: issue.text }) : t('admin.letters.checks.unread')
}

/**
 * Says what the export waits for.
 * @param issue The issue.
 * @returns The key of the sentence.
 */
function waitKey(issue: LetterIssue): 'waits' | 'waitsField' | 'waitsReading' {
  if (issue.kind === 'unread') return 'waitsReading'
  return issue.kind === 'empty' && issue.field === 'motivation' ? 'waits' : 'waitsField'
}
</script>

<template>
  <div>
    <p
      class="admin-check"
      :class="overflow ? 'admin-check--warning' : 'admin-check--done'"
    >
      <AdminIcon :name="overflow ? 'triangle-alert' : 'check'" />
      <span v-if="overflow"><b>{{ t('admin.letters.checks.tooLong', { count: overflow.lines }, overflow.lines) }}</b> {{ t('admin.letters.checks.shorten') }}</span>
      <span v-else>{{ t('admin.letters.checks.fits', { signs: t('admin.letters.checks.signs', { count: length }, length), lines: t('admin.letters.checks.lines', { count: linesLeft }, linesLeft) }) }}</span>
    </p>
    <p
      v-for="(issue, index) in others"
      :key="index"
      class="admin-check admin-check--warning"
    >
      <AdminIcon name="triangle-alert" />
      <span><b>{{ issueTitle(issue) }}</b> {{ t(`admin.letters.checks.${waitKey(issue)}`) }}</span>
    </p>
    <label
      v-if="isDrafted"
      class="checks__review"
    >
      <input
        v-model="reviewed"
        type="checkbox"
      >
      {{ t('admin.letters.checks.reviewed') }}
    </label>
    <p class="admin-check">
      <AdminIcon name="info" />
      <span>{{ t('admin.letters.checks.sender') }}</span>
    </p>
    <AdminMessage
      v-if="failure"
      :text="failure"
    />
    <p class="checks__actions">
      <slot name="before" />
      <AdminButton
        look="primary"
        icon="printer"
        :label="t('admin.letters.checks.print')"
        :pending="isPrinting"
        :aria-disabled="issues.length > 0"
        @click="issues.length || emit('print')"
      />
      <slot />
    </p>
  </div>
</template>

<style lang="scss" scoped>
.checks__review {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  min-height: 1.5rem;
  margin: 0 0 0.375rem;
  font-weight: 600;
  font-size: 0.84375rem;
}

.admin .checks__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0.875rem 0 0;

  :deep([aria-disabled="true"]) {
    opacity: 0.45;
    cursor: default;
  }
}
</style>
