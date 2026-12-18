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
const lang = computed(() => locale.value as 'fr' | 'en')
const steps = computed(() => orderedSteps(props.path).filter(step => !step.hidden))
const callNumber = computed(() => steps.value.length + 1)

/** One end of a step as the card writes it, with its machine-readable date when there is one. */
interface DateEdge {
  text: string
  datetime?: string
}

/**
 * Writes a date of `path.yaml` as the scene's lines do: `MM/YYYY`, or the year alone.
 * @param value A date, `present` or a placeholder.
 * @returns The text and, for a real date, its `datetime`.
 */
function edgeOf(value: string): DateEdge {
  if (value === 'present') return { text: t('scene.today') }
  const match = /^(\d{4})(?:-(\d{2}))?$/.exec(value)
  if (!match) return { text: value }
  return { text: match[2] ? `${match[2]}/${match[1]}` : match[1]!, datetime: value }
}

/**
 * The dates of a step: its start, then its end unless it is a milestone.
 * @param step The step.
 * @returns One or two ends.
 */
function datesOf(step: Step): DateEdge[] {
  return step.end === undefined ? [edgeOf(step.start)] : [edgeOf(step.start), edgeOf(step.end)]
}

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
  return { query: { ...route.query, step: id }, hash: route.hash }
}

/**
 * The visible steps that ran alongside one step, for the line read by screen readers.
 * @param step The step.
 * @returns Their titles, or nothing.
 */
function alongside(step: Step): string {
  return parallelSteps(props.path, step).filter(other => !other.hidden).map(other => other.title[lang.value]).join(', ')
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
              v-for="(edge, edgeIndex) in datesOf(step)"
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
            v-if="step.place"
            class="sr-only"
          >
            {{ step.place.city }}
          </p>
          <p
            v-if="alongside(step)"
            class="sr-only"
          >
            {{ t('steps.parallel', { list: alongside(step) }) }}
          </p>
          <ul
            v-if="step.keywords"
            class="sr-only"
            :aria-label="t('steps.keywords')"
          >
            <li
              v-for="keyword in step.keywords[lang]"
              :key="keyword"
            >
              {{ keyword }}
            </li>
          </ul>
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

<style lang="scss" scoped>
// Mockup v9 `.steps`, `.step`: each card is a port of call, opened by a band of sea whose bottom edge is the site's
// wave. The band is pale for a step to come, denser once passed, full at the boat's stop.
$radius: 0.85rem;

.step-list {
  width: min(100%, 80rem);
  margin-inline: auto;
  padding: 1.75rem 1rem 1rem;
}

.step-list__title {
  margin: 0 0 0.75rem;
  color: var(--ui-text-highlighted);
  font-size: clamp(2.25rem, 4.6vw, 3.5rem);
  line-height: 1.04;
}

.step-list__lead {
  max-width: 38rem;
  margin: -0.35rem 0 1.5rem;
  font-size: 1.125rem;
  line-height: 1.5;
  text-wrap: pretty;
}

.step-list__cards {
  display: grid;
  gap: 1.1rem 1rem;
  margin: 0 0 1rem;
  padding: 0;
  list-style: none;

  @media (min-width: 40rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (min-width: 64rem) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.step-card {
  --band: var(--site-band-1);

  position: relative;
  min-width: 0;
  padding: 0.7rem 1rem 0.95rem;
  border: 1px solid var(--ui-border);
  border-radius: $radius;
  background: var(--ui-bg);
  transition: border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;

  // The band of sea: a mask cuts its bottom edge into the wave.
  &::before {
    position: absolute;
    inset: 0 0 auto;
    height: 3.7rem;
    border-radius: calc($radius - 1px) calc($radius - 1px) 0 0;
    background: var(--band);
    content: "";
    pointer-events: none;
    transition: background-color 0.25s ease;
    mask:
      var(--site-wave-mask) 0 100% / 50px 12px repeat-x,
      linear-gradient(currentcolor 0 0) 0 0 / 100% calc(100% - 11px) no-repeat;
  }

  &--past {
    --band: var(--site-band-2);
  }

  &--current {
    --band: var(--site-band-3);
  }

  // The port to come is not a passed stop: no sea, its dashed outline is enough.
  &--call {
    border-style: dashed;
    border-color: var(--ui-border-accented);

    &::before {
      display: none;
    }

    @media (min-width: 40rem) {
      grid-column: 1 / -1;
    }

    @media (min-width: 64rem) {
      grid-column: span 2;
    }
  }

  &--current.step-card--call {
    border-color: var(--ui-primary);
  }
}

.step-card__body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.step-card__band {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.55rem;
  min-height: 1.75rem;
  margin: 0 0 1.45rem;
  padding-right: 7.6rem;
  color: var(--ui-text-highlighted);
  font-size: 0.75rem;
  text-transform: lowercase;

  .step-card--call & {
    margin-bottom: 0.55rem;
  }
}

.step-card__number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 9999px;
  background: var(--ui-bg);
  font-size: 0.8125rem;
  font-weight: 600;

  .step-card--current & {
    background: var(--site-accent);
    color: var(--ui-color-neutral-900);
  }
}

.step-card__glyph {
  width: 1.375rem;
  height: 1.375rem;
}

.step-card__title {
  margin: 0 0 0.4rem;
  color: var(--ui-text-highlighted);
  font-family: var(--font-sans);
  font-size: 1.0625rem;
  font-weight: 600;
  line-height: 1.3;
  transition: color 0.2s ease;
}

.step-card__open {
  color: inherit;
  text-align: start;
  text-decoration: none;
  cursor: pointer;

  // The whole card takes the click.
  &::after {
    position: absolute;
    inset: 0;
    border-radius: $radius;
    content: "";
  }

  &:focus-visible {
    border-radius: 0.25rem;
    outline: 2px solid var(--ui-primary);
    outline-offset: 3px;
  }
}

.step-card__meta {
  margin: 0 0 0.3rem;
  font-size: 0.8125rem;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

// The organisation's site, above the card's click layer.
.step-card__link {
  position: relative;
  z-index: 1;
  color: var(--ui-primary);
  text-decoration: underline;
  text-underline-offset: 0.18em;
}

// "Learn more" is only a cue: the card itself opens the details.
.step-card__cue {
  position: absolute;
  top: 0.57rem;
  right: 0.7rem;
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0.25rem 0.7rem;
  border-radius: 9999px;
  background: var(--ui-bg);
  color: var(--ui-text);
  font-size: 0.8125rem;
  font-weight: 500;
  pointer-events: none;
  transition: background-color 0.2s ease, color 0.2s ease;

  &--primary {
    background: var(--ui-primary);
    color: var(--ui-bg);
  }
}

// From two columns, the summary is read in the card, three lines at most; on a phone the details give it.
.step-card__summary {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);

  @media (min-width: 40rem) {
    position: static;
    display: -webkit-box;
    width: auto;
    height: auto;
    margin: 0.5rem 0 0;
    overflow: hidden;
    clip-path: none;
    font-size: 0.875rem;
    line-height: 1.5;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
  }
}

@keyframes step-roll {
  to {
    mask-position: 50px 100%, 0 0;
  }
}

// Hover or keyboard focus is unmistakable (Spec 04): the card lifts, its band deepens and rolls, its pill fills.
@media (hover: hover) and (pointer: fine) {
  .step-card:hover,
  .step-card:has(:focus-visible) {
    border-color: var(--ui-primary);
    box-shadow: 0 16px 26px -18px var(--site-shadow);
    transform: translateY(-3px);

    &::before {
      background: var(--site-band-hover);
      animation: step-roll 1.5s linear infinite;
    }

    .step-card__title {
      color: var(--ui-primary);
    }

    .step-card__cue:not(.step-card__cue--primary) {
      background: var(--ui-primary);
      color: var(--ui-bg);
    }
  }
}

// Reduced motion (the system's or the accessibility panel's): no lift; _a11y.scss already stops the rolling.
@media (prefers-reduced-motion: reduce) {
  .step-card:is(:hover, :has(:focus-visible)) {
    transform: none;
  }
}

:global(html.reduce-motion) .step-card:is(:hover, :has(:focus-visible)) {
  transform: none;
}
</style>
