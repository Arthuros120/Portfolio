<script setup lang="ts">
import type { Step } from '#shared/content/path'
import { orderedSteps, parallelTitles } from '#shared/content/steps'

// The step list under the scene (Spec 04, Step list; Spec 06, Semantic HTML): every visible step as a card, the
// indexable source of the path, readable without JavaScript. A card opens its step's details (`?step=<id>`) and
// never moves the boat; the last card is the port to come and leads to the contact.
const props = defineProps<{
  path: Step[]
  /** The scene's stop: 0 is the departure, then one stop per step, then the port to come. */
  position: number
}>()

const { t } = useI18n()
const detailsOf = useDetailLink('step')
const lang = useLang()
const steps = computed(() => orderedSteps(props.path))
const callNumber = computed(() => steps.value.length + 1)

/**
 * Where the card stands in the voyage: passed, the boat's stop, or to come (mockup v9, the band's depth).
 * @param number The step's stop in the scene.
 * @returns The state's class.
 */
function stateOf(number: number): string {
  if (number === props.position) return 'step-card--current'
  return number < props.position ? 'step-card--past' : ''
}

/**
 * What the card leaves to the details, as one line for screen readers and search engines: the place, the steps
 * alongside and the keywords. One paragraph rather than an element each and a list item per keyword: the cards were a
 * quarter of the page's first HTML (issue 146).
 * @param step The step.
 * @returns The line, or an empty string.
 */
function hiddenFacts(step: Step): string {
  const parallel = parallelTitles(props.path, step, lang.value)
  return [
    step.place?.city,
    parallel && t('steps.parallel', { list: parallel }),
    step.keywords && t('steps.keywordList', { list: step.keywords[lang.value].join(', ') }),
  ].filter(Boolean).join('. ')
}
</script>

<template>
  <div class="step-list">
    <!-- The page's first wave line: it docks under the header once scrolled past (Spec 12). -->
    <SectionWave :step="0" />
    <h2
      id="steps-title"
      class="step-list__title"
    >
      {{ t('steps.title') }}
    </h2>
    <p class="step-list__lead">
      {{ t('steps.lead') }}
    </p>
    <ol
      class="step-list__cards"
      aria-labelledby="steps-title"
    >
      <li
        v-for="(step, index) in steps"
        :key="step.id"
        class="step-card"
        :class="stateOf(index + 1)"
        :data-cue="t('steps.more')"
      >
        <p
          class="step-card__band"
          :style="{ '--glyph': glyphMask(step.kind) }"
        >
          {{ t(`kind.${step.kind}`) }}
        </p>
        <h3 class="step-card__title">
          <!-- One focus stop per card; its ::after spreads the click over the whole card (Spec 04). A link to the
                 step's readable URL (Spec 02): the step modal answers the query, and a new tab opens it too. -->
          <NuxtLink
            class="step-card__open"
            :to="detailsOf(step.id)"
            :prefetch="false"
            aria-haspopup="dialog"
            :aria-current="index + 1 === position ? 'step' : undefined"
          >
            {{ step.title[lang] }}
          </NuxtLink>
        </h3>
        <!-- The place and the dates are two lines of one paragraph: one element less per step (EcoIndex, issue 231). -->
        <p class="step-card__meta">
          <template v-if="step.organization">
            <a
              v-if="step.organization.url && step.organization.url.startsWith('https://')"
              class="step-card__link"
              :href="step.organization.url"
              rel="noopener"
            >{{ step.organization.name }}</a>
            <template v-else>
              {{ step.organization.name }}
            </template>{{ '\n' }}
          </template>
          <template
            v-for="(edge, edgeIndex) in stepDates(step, { locale: lang, today: t('scene.today') })"
            :key="edgeIndex"
          >
            {{ edgeIndex ? ' – ' : '' }}<time
              v-if="edge.datetime"
              :datetime="edge.datetime"
            >{{ edge.text }}</time>
            <template v-else>
              {{ edge.text }}
            </template>
          </template>
        </p>
        <p
          v-if="step.summary"
          class="step-card__summary"
        >
          {{ step.summary[lang] }}
        </p>
        <!-- Place, parallel steps and keywords are read in the details; they stay in the HTML for screen readers
               and search engines (Spec 06). -->
        <p
          v-if="hiddenFacts(step)"
          class="sr-only"
        >
          {{ hiddenFacts(step) }}
        </p>
      </li>
      <li
        class="step-card step-card--call"
        :class="stateOf(callNumber)"
        :data-cue="t('hero.contact')"
      >
        <p
          class="step-card__band"
          :style="{ '--glyph': glyphMask('call') }"
        >
          {{ t('steps.callKind') }}
        </p>
        <h3 class="step-card__title">
          <!-- The port to come is not a step: it leads to the contact (mockup). -->
          <a
            href="#contact"
            class="step-card__open"
            :aria-current="callNumber === position ? 'step' : undefined"
          >{{ t('steps.callTitle') }}</a>
        </h3>
        <p class="step-card__meta">
          {{ t('steps.callLine') }}
        </p>
      </li>
    </ol>
  </div>
</template>

<style lang="scss" scoped src="./StepList.scss"></style>
