<script setup lang="ts">
import type { Step } from '#shared/content/path'
import { parallelSteps } from '#shared/content/steps'

// The current step written beside the boat (Spec 04, Banner format; mockup `.now`): real HTML over the picture, the
// same facts as its card in the step list. In the sky from 75rem, under the mini-map below that.
const props = defineProps<{
  /** The step the boat is at, or null at the port to come. */
  step: Step | null
  /** Its place among the steps, from 1. */
  number: number
  total: number
  /** Every step of path.yaml, for the steps run alongside. */
  path: Step[]
  /** Recommendations to reach by a link, when the scene has no room for their bubbles (Spec 20); 0 otherwise. */
  voices?: number
}>()

const { locale, t } = useI18n()
const route = useRoute()
const linkHash = useLinkHash()
const lang = computed(() => locale.value as 'fr' | 'en')
// The details open scrolled to the recommendations when the link below asks for them.
const detailsAt = useState<string>('step-details-at', () => '')

/** The dates, short, as on the card. */
const dates = computed(() => props.step ? stepDates(props.step, { locale: lang.value, today: t('scene.today') }) : [])

/** The visible steps that ran alongside this one. */
const alongside = computed(() => {
  if (!props.step) return ''
  return parallelSteps(props.path, props.step).map(other => other.title[lang.value]).join(', ')
})
</script>

<template>
  <div class="step-text">
    <p class="step-text__kicker">
      <SceneGlyph
        :kind="step?.kind ?? 'call'"
        class="step-text__glyph"
      />
      <span>{{ step ? t(`kind.${step.kind}`) : t('steps.callKind') }}</span>
      <span
        v-if="step"
        class="step-text__rank"
      >{{ t('scene.rank', { index: number, total }) }}</span>
    </p>
    <p class="step-text__title">
      {{ step ? step.title[lang] : t('steps.callTitle') }}
    </p>
    <template v-if="step">
      <p
        v-if="step.organization"
        class="step-text__meta"
      >
        {{ step.organization.name }}
      </p>
      <p class="step-text__meta step-text__facts">
        <span>
          <template
            v-for="(edge, edgeIndex) in dates"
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
        </span>
        <span v-if="step.place">{{ step.place.city }}</span>
      </p>
      <p
        v-if="alongside"
        class="step-text__alongside"
      >
        <span
          class="step-text__ring"
          aria-hidden="true"
        />{{ t('steps.parallel', { list: alongside }) }}
      </p>
      <!-- Keywords on wide and tall enough screens only; the list and the details always give them. -->
      <ul
        v-if="step.keywords"
        class="step-text__tags"
        :aria-label="t('steps.keywords')"
      >
        <li
          v-for="keyword in step.keywords[lang]"
          :key="keyword"
        >
          {{ keyword }}
        </li>
      </ul>
      <p class="step-text__actions">
        <NuxtLink
          :to="{ query: { ...route.query, step: step.id }, hash: linkHash }"
          :prefetch="false"
          aria-haspopup="dialog"
          class="step-text__more"
        >
          {{ t('steps.more') }}<span class="sr-only">{{ t('scene.moreAbout', { title: step.title[lang] }) }}</span>
        </NuxtLink>
        <NuxtLink
          v-if="voices"
          :to="{ query: { ...route.query, step: step.id }, hash: linkHash }"
          :prefetch="false"
          aria-haspopup="dialog"
          class="step-text__more"
          @click="detailsAt = 'recommendations'"
        >
          {{ t('recs.count', { n: voices }, voices) }}
        </NuxtLink>
      </p>
    </template>
    <template v-else>
      <p class="step-text__line">
        {{ t('steps.callLine') }}
      </p>
      <p class="step-text__actions step-text__actions--call">
        <UButton
          class="step-text__contact"
          to="#contact"
          :prefetch="false"
          :label="t('hero.contact')"
        />
      </p>
    </template>
  </div>
</template>

<style lang="scss" scoped>
// Mockup `.now`: no box of its own, the sky is its page. Its links take the pointer, the rest lets the wind through.
.step-text {
  color: var(--ui-text);
  pointer-events: none;
  animation: step-text-arrive 0.5s ease both;

  :deep(:is(a, button)) {
    pointer-events: auto;
  }
}

@keyframes step-text-arrive {
  from {
    opacity: 0;
    transform: translateY(0.5rem);
  }
}

.step-text__kicker {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.2rem 0.45rem;
  margin: 0 0 0.25rem;
  color: var(--ui-text-highlighted);
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  text-transform: lowercase;
}

.step-text__glyph {
  width: 1.25rem;
  height: 1.25rem;
}

.step-text__rank {
  margin-left: 0.3rem;
  padding-left: 0.75rem;
  border-left: 1px solid var(--ui-border-accented);
  color: var(--ui-text-muted);
}

// Two title lines at most: the text never runs into the sea (mockup).
.step-text__title {
  display: -webkit-box;
  margin: 0 0 0.35rem;
  overflow: hidden;
  color: var(--ui-text-highlighted);
  font-size: 1.125rem;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.01em;
  text-wrap: balance;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;

  @media (min-width: 75rem) {
    margin-bottom: 0.5rem;
    font-size: 1.375rem;
  }
}

.step-text__meta {
  margin: 0 0 0.2rem;
  font-size: 0.8125rem;
  line-height: 1.35;
}

.step-text__facts {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.25rem;
}

.step-text__alongside {
  display: -webkit-box;
  margin: 0.15rem 0 0;
  overflow: hidden;
  font-size: 0.8125rem;
  line-height: 1.4;
  -webkit-box-orient: vertical;
  // One line on phones, two on tablets: with a title on two lines the text still ends inside the text zone (#31).
  -webkit-line-clamp: 1;

  @media (min-width: 40rem) {
    -webkit-line-clamp: 2;
  }

  // Three lines at most in the sky: a long list would run into the sea; the details give it whole.
  @media (min-width: 75rem) {
    -webkit-line-clamp: 3;
  }
}

// The ring of a parallel step, as on the mini-map.
.step-text__ring {
  display: inline-block;
  width: 0.75rem;
  height: 0.75rem;
  margin-right: 0.45rem;
  border: 2px solid var(--site-sail);
  border-radius: 50%;
  background: var(--site-chip);
  vertical-align: -0.06rem;
}

.step-text__tags {
  display: none;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin: 0.65rem 0 0;
  padding: 0;
  list-style: none;

  li {
    padding: 0.25rem 0.5rem;
    border-radius: 0.375rem;
    background: var(--ui-bg-elevated);
    box-shadow: inset 0 0 0 1px var(--ui-border-accented);
    color: var(--ui-text-highlighted);
    font-size: 0.75rem;
    font-weight: 500;
    line-height: 1rem;
  }

  @media (min-width: 75rem) and (min-height: 46rem) {
    display: flex;
  }
}

.step-text__line {
  margin: 0;
  font-size: 0.9375rem;
  line-height: 1.55;
}

.step-text__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.25rem;
  margin: 0.35rem 0 0;

  &--call {
    margin: 0.8rem 0 0.5rem;
  }
}

// At the final port of call, the way to the contact port calls softly (Spec 09); still with reduced motion.
.step-text__contact {
  animation: step-text-call 2.4s ease-in-out infinite;
}

@keyframes step-text-call {
  0%,
  100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--site-accent) 55%, transparent); }
  50% { box-shadow: 0 0 0 0.45rem color-mix(in srgb, var(--site-accent) 0%, transparent); }
}

@media (prefers-reduced-motion: reduce) {
  .step-text__contact { animation: none; }
}

:global(html.reduce-motion) .step-text__contact {
  animation: none;
}

.step-text__more {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  color: var(--ui-primary);
  font-size: 0.875rem;
  font-weight: 600;
  text-underline-offset: 0.18em;

  &:hover,
  &:focus-visible {
    text-decoration: underline;
  }
}
</style>
