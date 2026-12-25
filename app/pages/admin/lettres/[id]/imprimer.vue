<script setup lang="ts">
import { letterFileName, letterMoment } from '#shared/admin/letterDocument'
import { letterIssues } from '#shared/admin/letterIssues'
import type { LetterIssue } from '#shared/admin/letterIssues'
import type { OpenedLetter } from '#shared/admin/letterRows'

// A letter alone on its page (Spec 26, “From the letter to the PDF”): the browser prints it or saves it as a PDF, under
// the title of this page. Nothing is kept on the server.
const { id } = defineProps<{ id: string }>()
const { t } = useI18n()
const { data: letter, state, isUnknown, load } = useAdminData<OpenedLetter>(() => `letters/${encodeURIComponent(id)}`)
const issues = shallowRef<LetterIssue[]>()
const openedAt = new Date()
/** Only the button of the editor exports a letter: a draft has no day yet, and its application tells nothing. */
const isReady = computed(() => issues.value?.length === 0 && letter.value?.state !== 'draft')

useHead({
  // The language and the author of the PDF are those of the page.
  htmlAttrs: { lang: () => letter.value?.language ?? 'fr' },
  title: () => letter.value ? letterFileName(letter.value) : t('admin.letters.editor.title'),
  meta: () => letter.value ? [{ name: 'author', content: letter.value.sender[letter.value.language].name }] : [],
})

/** Opens the print dialog of the browser. */
function print() {
  window.print()
}

/**
 * Prints the letter once it is drawn, unless it is not ready: this address can be opened without the editor.
 * @param room What the page measured.
 * @param room.extraLines How many lines go over it.
 */
function start({ extraLines }: { extraLines: number }) {
  const isFirst = !issues.value
  issues.value = letterIssues(letter.value!, extraLines)
  if (isFirst && isReady.value) print()
}
</script>

<template>
  <AdminUnknown v-if="isUnknown" />
  <main
    v-else
    class="print"
  >
    <div
      class="print__bar"
      lang="fr"
    >
      <AdminButton
        icon="arrow-left"
        :to="`/admin/lettres/${id}`"
        :label="t('admin.letters.printing.back')"
      />
      <AdminButton
        v-if="isReady"
        look="primary"
        icon="printer"
        :label="t('admin.letters.printing.print')"
        @click="print"
      />
      <p v-if="issues">
        {{ t(`admin.letters.printing.${isReady ? 'hint' : issues.length ? 'blocked' : 'draft'}`) }}
      </p>
      <AdminFailure
        v-if="state === 'failed'"
        :what="t('admin.letters.editor.what')"
        @retry="load"
      />
    </div>
    <div
      v-if="letter"
      class="print__page"
    >
      <LetterPage
        :letter="letter"
        :recipient="letter.recipient"
        :sender="letter.sender[letter.language]"
        :date="letterMoment(letter, openedAt)"
        @measured="start"
      />
    </div>
  </main>
</template>

<style lang="scss" scoped>
.print__bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 0.75rem;
  align-items: center;
  max-width: 210mm;
  margin: 0 auto;
  padding: 1rem;

  p {
    flex: 1 1 16rem;
    margin: 0;
    color: var(--ui-text-muted);
    font-size: 0.8125rem;
  }
}

// Wider than a phone: the page then scrolls on its own, and not the screen.
.print__page {
  overflow-x: auto;

  > * {
    margin: 0 auto;
  }
}

@media print {
  .print__bar {
    display: none;
  }

  .print__page {
    overflow: visible;
  }
}
</style>
