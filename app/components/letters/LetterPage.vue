<script setup lang="ts">
import { bracketPieces, letterDay, letterPlaceAndDate, letterWords, printedParagraphs, subjectInLine } from '#shared/admin/letterDocument'
import type { LetterDraft, LetterSender } from '#shared/admin/letterRows'
import { LETTER_PARTS } from '#shared/admin/vocabulary'
import { SITE_URL } from '#shared/seo'
import { siteLinkFrom } from '#shared/visitOrigins'
import Band from '~/assets/svg/cv/letter-band.svg'

// The page of a cover letter (Spec 26; mockup V2 boards LettreSite, LettreSobre and LettreAnglais), on the sheet of the
// CVs. The editor shows it as it prints; only the browser knows how tall a text is, so the page measures itself.
const props = defineProps<{
  letter: LetterDraft
  recipient: string[]
  sender: LetterSender
  /** The day it bears. */
  date: Date
}>()
const emit = defineEmits<{
  /** How many lines go over the page, and how many are left. */
  measured: [room: { extraLines: number, linesLeft: number }]
}>()

const isSite = computed(() => props.letter.style === 'site')
const words = computed(() => letterWords(props.letter.language))
/** The paragraphs of the body; the motivation says that it is missing. */
const paragraphs = computed(() => [
  ...LETTER_PARTS.flatMap((part, index) => {
    const printed = printedParagraphs(props.letter.paragraphs[index] ?? '')
    return part === 'motivation' && !printed.length ? [words.value.motivation] : printed
  }),
  ...printedParagraphs(props.letter.closing),
])
const body = useTemplateRef('body')
const content = useTemplateRef('content')

/** The room left the last time, in pixels. */
let measured: number | undefined

/** Measures the room left once the text is drawn, with its own typeface. */
async function measure() {
  await nextTick()
  await document.fonts.ready
  // Left meanwhile.
  if (!body.value || !content.value) return
  const line = Number.parseFloat(getComputedStyle(content.value).lineHeight)
  const left = body.value.clientHeight - content.value.offsetHeight
  // Said when it changes only: what listens may draw the page again.
  if (left === measured) return
  measured = left
  emit('measured', { extraLines: Math.max(0, Math.ceil(-left / line)), linesLeft: Math.max(0, Math.floor(left / line)) })
}
onMounted(() => watch(props, measure, { immediate: true, deep: true }))
</script>

<template>
  <CvSheet
    :look="isSite ? 'site' : 'ats'"
    class="letter"
    :lang="letter.language"
  >
    <header
      v-if="isSite"
      class="letter__band"
    >
      <Band />
      <div class="letter__name">
        <h1>{{ sender.name }}</h1>
        <p>{{ sender.role }}</p>
      </div>
    </header>
    <div
      ref="body"
      class="paper__body letter__body"
    >
      <div
        ref="content"
        class="letter__content"
      >
        <p
          v-if="isSite"
          class="letter__sender"
        >
          {{ sender.city }} · <a :href="`mailto:${sender.email}`">{{ sender.email }}</a> · <a :href="siteLinkFrom('letter')">{{ SITE_URL.replace('https://', '') }}</a>
        </p>
        <template v-else>
          <h1>{{ sender.name }}</h1>
          <p><b>{{ sender.role }}</b></p>
          <p>{{ sender.city }}, {{ words.country }} · <a :href="`mailto:${sender.email}`">{{ sender.email }}</a></p>
          <p><a :href="siteLinkFrom('letter')">{{ SITE_URL }}</a></p>
        </template>
        <p class="letter__recipient">
          <span
            v-for="(line, index) in recipient"
            :key="index"
          >{{ line }}</span>
        </p>
        <p class="letter__date">
          {{ letterPlaceAndDate(sender.city, date, letter.language) }}
        </p>
        <p class="letter__subject">
          {{ words.subjectLabel }} {{ subjectInLine(letter.subject) }}
        </p>
        <p class="letter__greeting">
          {{ letter.greeting }}
        </p>
        <p
          v-for="(paragraph, index) in paragraphs"
          :key="index"
          class="letter__paragraph"
        >
          <span
            v-for="(piece, rank) in bracketPieces(paragraph)"
            :key="rank"
            :class="{ letter__field: piece.isField }"
          >{{ piece.text }}</span>
        </p>
        <div class="letter__signature">
          <svg
            v-if="isSite"
            viewBox="0 0 150 8"
            preserveAspectRatio="none"
            aria-hidden="true"
          ><path d="M2 5 q7.5 -5 15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0" /></svg>
          <p>{{ sender.name }}</p>
        </div>
        <p class="letter__enclosure">
          {{ words.enclosure }}
        </p>
      </div>
    </div>
    <p
      v-if="isSite"
      class="letter__foot"
    >
      <a :href="siteLinkFrom('letter')">{{ SITE_URL.replace('https://', '') }}</a>
      <span>{{ words.foot.replace('{date}', letterDay(date, letter.language)) }}</span>
    </p>
  </CvSheet>
</template>

<style lang="scss" scoped src="./LetterPage.scss"></style>
