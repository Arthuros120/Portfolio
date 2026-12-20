<script setup lang="ts">
import type { Step } from '#shared/content/path'
import { orderedSteps, parallelSteps } from '#shared/content/steps'

// The details of one step (Spec 04, "Learn more"; mockup v9 `.dlg`): everything path.yaml says about it, opened by
// `?step=<id>` from a card, a deep link or the scene. An unknown or hidden step opens nothing.
const props = defineProps<{ path: Step[] }>()

const { locale, t } = useI18n()
const { id, close } = useDetailModal('step')
const lang = computed(() => locale.value as 'fr' | 'en')
const visible = computed(() => orderedSteps(props.path).filter(step => !step.hidden))
// The last step shown stays while the modal closes, so its content does not vanish during the closing animation.
const shown = shallowRef<Step | null>(null)
watchEffect(() => {
  if (!id.value) return
  const step = visible.value.find(candidate => candidate.id === id.value)
  // A stale or hidden link drops its query rather than open an empty window.
  if (step) shown.value = step
  else close()
})

// Opened from the scene's recommendation link (Spec 20, no room for bubbles): the window shows them first. The
// section exists once the window has drawn its content, a frame or two after opening.
const detailsAt = useState<string>('step-details-at', () => '')
watch([shown, detailsAt], () => {
  if (detailsAt.value !== 'recommendations' || !shown.value) return
  detailsAt.value = ''
  setTimeout(() => document.getElementById('step-recommendations')?.scrollIntoView({ block: 'start' }), 250)
})

/** The dates with their precision, the month by its name. */
const dates = computed(() => shown.value ? stepDates(shown.value, { locale: lang.value, today: t('scene.today'), long: true }) : [])

/** The place: the city, and its country when the step was abroad. */
const place = computed(() => {
  const where = shown.value?.place
  if (!where) return ''
  if (where.country === 'FR') return where.city
  const country = new Intl.DisplayNames(lang.value, { type: 'region' }).of(where.country) ?? where.country
  return `${where.city}, ${country}`
})

/** The visible steps that ran alongside this one. */
const alongside = computed(() => {
  if (!shown.value) return ''
  return parallelSteps(props.path, shown.value).filter(other => !other.hidden).map(other => other.title[lang.value]).join(', ')
})
</script>

<template>
  <DetailModal
    name="step"
    :title="shown?.title[lang] ?? ''"
    :kicker="shown ? t(`kind.${shown.kind}`) : ''"
  >
    <template v-if="shown">
      <p
        v-if="shown.organization"
        class="step-details__organization"
      >
        <a
          v-if="shown.organization.url && shown.organization.url.startsWith('https://')"
          :href="shown.organization.url"
          rel="noopener"
        >{{ shown.organization.name }}</a>
        <template v-else>
          {{ shown.organization.name }}
        </template>
      </p>
      <p class="step-details__chips">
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
        <span v-if="place">{{ place }}</span>
      </p>
      <p
        v-if="shown.sector"
        class="step-details__meta"
      >
        {{ t('steps.sector', { sector: shown.sector[lang] }) }}
      </p>
      <p
        v-if="shown.summary"
        class="step-details__summary"
      >
        {{ shown.summary[lang] }}
      </p>
      <ul
        v-if="shown.details"
        class="step-details__list"
      >
        <li
          v-for="detail in shown.details[lang]"
          :key="detail"
        >
          {{ detail }}
        </li>
      </ul>
      <p
        v-if="alongside"
        class="step-details__meta step-details__alongside"
      >
        <span
          class="step-details__ring"
          aria-hidden="true"
        />
        {{ t('steps.parallel', { list: alongside }) }}
      </p>
      <ul
        v-if="shown.keywords"
        class="step-details__tags"
        :aria-label="t('steps.keywords')"
      >
        <li
          v-for="keyword in shown.keywords[lang]"
          :key="keyword"
        >
          {{ keyword }}
        </li>
      </ul>
      <section
        v-if="shown.recommendations?.length"
        class="step-details__recommendations"
        aria-labelledby="step-recommendations"
      >
        <h3
          id="step-recommendations"
          class="step-details__kicker"
        >
          {{ t('recs.title', shown.recommendations.length) }}
        </h3>
        <RecommendationFigure
          v-for="(recommendation, index) in shown.recommendations"
          :key="index"
          :recommendation="recommendation"
        />
      </section>
    </template>
  </DetailModal>
</template>

<style lang="scss" scoped>
// Mockup v9 `.dbody`: dates and place as chips, the summary larger, details as a list, the recommendations on a
// tinted foot.
.step-details__organization {
  margin: 0 0 0.6rem;
  color: var(--ui-text);
  font-weight: 500;

  a {
    color: var(--ui-primary);
    text-decoration: underline;
    text-underline-offset: 0.18em;
  }
}

.step-details__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin: 0 0 0.55rem;

  span {
    padding: 0.2rem 0.65rem;
    border-radius: 9999px;
    background: var(--site-chip);
    color: var(--ui-text-highlighted);
    font-size: 0.75rem;
    line-height: 1.25rem;
  }
}

.step-details__meta {
  margin: 0 0 0.2rem;
  font-size: 0.8125rem;
  line-height: 1.35;
}

.step-details__summary {
  margin: 0.8rem 0 0;
  color: var(--ui-text-highlighted);
  font-size: 1.0625rem;
  line-height: 1.6;
}

.step-details__list {
  margin: 0.7rem 0 0;
  padding: 0 0 0 1.1rem;
  font-size: 0.9375rem;
  line-height: 1.55;
  list-style: disc;

  li {
    margin: 0.3rem 0 0;
    padding-left: 0.15rem;
  }

  li::marker {
    color: var(--ui-primary);
  }
}

.step-details__alongside {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin-top: 0.9rem;
  font-size: 0.875rem;
}

// The ring of a parallel step, as on the mini-map and in the legend.
.step-details__ring {
  flex: none;
  width: 0.75rem;
  height: 0.75rem;
  border: 2px solid var(--site-sail);
  border-radius: 50%;
  background: var(--site-chip);
}

.step-details__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin: 0.9rem 0 0;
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
}

.step-details__recommendations {
  margin: 1.4rem -1.625rem -1.625rem;
  padding: 1.1rem 1.625rem 1.35rem;
  background: var(--site-tint);
}

.step-details__kicker {
  margin: 0 0 0.6rem;
  color: var(--ui-text-highlighted);
  font-family: var(--font-sans);
  font-size: 0.8125rem;
  text-transform: lowercase;
}
</style>
