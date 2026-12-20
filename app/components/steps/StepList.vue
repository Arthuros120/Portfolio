<script setup lang="ts">
import type { Step } from '#shared/content/path'
import { orderedSteps, parallelSteps } from '#shared/content/steps'

// The step list under the scene (Spec 04, Step list; Spec 06, Semantic HTML): every visible step as a card, the
// indexable source of the path, readable without JavaScript. A card opens its step's details (`?step=<id>`) and
// never moves the boat; the last card is the port to come and leads to the contact.
const props = defineProps<{
  path: Step[]
  /** The scene's stop: 0 is the departure, then one stop per step, then the port to come. */
  position: number
}>()

const { locale, t } = useI18n()
const route = useRoute()
const linkHash = useLinkHash()
const lang = computed(() => locale.value as 'fr' | 'en')
const steps = computed(() => orderedSteps(props.path).filter(step => !step.hidden))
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
 * The URL of a step's details: this page with `?step=<id>`, as useDetailModal reads it.
 * @param id The step.
 * @returns The route.
 */
function detailsOf(id: string) {
  return { query: { ...route.query, step: id }, hash: linkHash.value }
}

/**
 * The visible steps that ran alongside one step, for the line read by screen readers.
 * @param step The step.
 * @returns Their titles, or nothing.
 */
function alongside(step: Step): string {
  return parallelSteps(props.path, step).filter(other => !other.hidden).map(other => other.title[lang.value]).join(', ')
}

/**
 * What the card leaves to the details, as one line for screen readers and search engines: the place, the steps
 * alongside and the keywords. One paragraph rather than an element each and a list item per keyword: the cards were a
 * quarter of the page's first HTML (issue 146).
 * @param step The step.
 * @returns The line, or an empty string.
 */
function hiddenFacts(step: Step): string {
  const parallel = alongside(step)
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
      >
        <article class="step-card__body">
          <p class="step-card__band">
            <span
              class="step-card__number"
              aria-hidden="true"
            >{{ index + 1 }}</span>
            <SceneGlyph
              :kind="step.kind"
              class="step-card__glyph"
            />
            <span>{{ t(`kind.${step.kind}`) }}</span>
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
          <p
            v-if="step.organization"
            class="step-card__meta"
          >
            <a
              v-if="step.organization.url && step.organization.url.startsWith('https://')"
              class="step-card__link"
              :href="step.organization.url"
              rel="noopener"
            >{{ step.organization.name }}</a>
            <template v-else>
              {{ step.organization.name }}
            </template>
          </p>
          <p class="step-card__meta">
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
          <span
            class="step-card__cue"
            aria-hidden="true"
          >{{ t('steps.more') }}</span>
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
        </article>
      </li>
      <li
        class="step-card step-card--call"
        :class="stateOf(callNumber)"
      >
        <article class="step-card__body">
          <p class="step-card__band">
            <SceneGlyph
              kind="call"
              class="step-card__glyph"
            />
            <span>{{ t('steps.callKind') }}</span>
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
          <span
            class="step-card__cue step-card__cue--primary"
            aria-hidden="true"
          >{{ t('hero.contact') }}</span>
        </article>
      </li>
    </ol>
  </div>
</template>

<style lang="scss" scoped src="./StepList.scss"></style>
