<script setup lang="ts">
import { blocksOf, CV_SECTIONS, groupBlocks, headingOf, type CvBlock } from '#shared/cv/blocks'
import { longDate, type CvDocument } from '#shared/cv/buildCv'
import { cvWords, fill } from '#shared/cv/words'
import { SITE_URL } from '#shared/seo'
import { siteLinkFrom } from '#shared/visitOrigins'

// A whole CV, sheet by sheet (Spec 23). Only the browser knows how tall a text is, so the sheets are filled there, block
// by block: what does not fit goes to the next one, except on a one-page file, which says by how much it overflows.
const props = defineProps<{ document: CvDocument }>()
const emit = defineEmits<{
  /** The sheets are filled: how many there are, and by how many pixels the fullest one overflows. */
  ready: [result: { pages: number, overflow: number }]
}>()

const look = computed(() => props.document.style)
const words = computed(() => cvWords(props.document.locale))
const onePage = computed(() => props.document.length === 'one-page')
const blocks = computed(() => (look.value === 'site' ? (['experience', 'education', 'projects'] as const) : CV_SECTIONS)
  .flatMap(section => blocksOf(props.document, section)))
/** The side column holds as many families of tools as it can; the full version takes the rest to its last sheet. */
const skills = computed(() => blocksOf(props.document, 'skills'))
const sideSkills = shallowRef(skills.value)
const sheets = shallowRef<CvBlock[][]>([blocks.value])
const state = ref<'filling' | 'ready'>('filling')
const overflow = ref(0)
const root = useTemplateRef('root')

/** The sheets as they are drawn: their sections, and whether each began on an earlier sheet. */
const drawn = computed(() => {
  const begun = new Set<string>(look.value === 'site' ? ['skills'] : [])
  return sheets.value.map(sheet => groupBlocks(sheet).map((group) => {
    const title = headingOf(props.document, group.section, begun.has(group.section))
    begun.add(group.section)
    return { ...group, title }
  }))
})

/**
 * Measures by how much the content of a sheet passes the room it has.
 * @param index The sheet.
 * @returns The pixels over: down in one column, to the side in two. 0 when it fits.
 */
function overflowOf(index: number): number {
  const body = root.value?.querySelectorAll<HTMLElement>('.paper__body')[index]
  if (!body) return 0
  return Math.max(body.scrollHeight - body.clientHeight, body.scrollWidth - body.clientWidth)
}

/** Fills the sheets, then says so to the print script and to the page around. */
async function fillSheets() {
  state.value = 'filling'
  // Text is measured with its own typeface, or not at all.
  await document.fonts.ready
  if (onePage.value) {
    sheets.value = [blocks.value]
  }
  else {
    sheets.value = [[]]
    sideSkills.value = skills.value
    await nextTick()
    while (look.value === 'site' && sideSkills.value.length && overflowOf(0) > 0) {
      sideSkills.value = sideSkills.value.slice(0, -1)
      await nextTick()
    }
    const rest = look.value === 'site' ? skills.value.slice(sideSkills.value.length) : []
    for (const block of [...blocks.value, ...rest]) {
      const full = sheets.value.slice(0, -1)
      const current = sheets.value.at(-1)!
      sheets.value = [...full, [...current, block]]
      await nextTick()
      // A block alone on its sheet stays there: a new sheet would not hold it better.
      if (current.length && overflowOf(full.length) > 0) sheets.value = [...full, current, [block]]
    }
  }
  await nextTick()
  overflow.value = Math.max(...sheets.value.keys().map(overflowOf))
  state.value = 'ready'
  emit('ready', { pages: sheets.value.length, overflow: overflow.value })
}

onMounted(() => watch(() => props.document, fillSheets, { immediate: true }))
</script>

<template>
  <div
    ref="root"
    class="cv"
    :data-state="state"
    :data-overflow="overflow"
  >
    <CvSheet
      v-for="(sections, index) in drawn"
      :key="index"
      :look="look"
      :large="onePage"
    >
      <template v-if="look === 'site'">
        <CvSiteHeader
          :name="document.name"
          :role="document.role"
          :photo="document.photo"
          :strip="index > 0"
        />
        <p
          v-if="index === 0"
          class="cv-headline"
        >
          {{ document.headline }}
        </p>
      </template>
      <div
        class="paper__body"
        :class="look === 'site' && (index ? ['cv-flow', { 'cv-flow--balanced': state === 'ready' && index === drawn.length - 1 }] : 'cv-columns')"
      >
        <CvAtsHeader
          v-if="look === 'ats' && index === 0"
          :name="document.name"
          :role="document.role"
          :location="document.location"
          :country="words.country"
          :contact="document.contact"
        />
        <div>
          <CvSection
            v-for="section in sections"
            :key="section.section"
            :look="look"
            :title="section.title"
          >
            <CvBlock
              v-for="block in section.blocks"
              :key="block.id"
              :look="look"
              :block="block"
              :words="words"
            />
          </CvSection>
        </div>
        <CvSide
          v-if="look === 'site' && index === 0"
          :document="document"
          :skills="sideSkills"
        />
      </div>
      <p
        v-if="look === 'site'"
        class="cv-foot"
      >
        <a :href="siteLinkFrom('cv')">{{ SITE_URL.replace('https://', '') }}</a>
        <span v-if="onePage">{{ fill(words.updated, { date: longDate(document.builtOn, document.locale) }) }}</span>
        <span v-else>{{ document.name }} · {{ index + 1 }} / {{ drawn.length }}</span>
      </p>
    </CvSheet>
  </div>
</template>
