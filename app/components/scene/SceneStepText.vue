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

<style lang="scss" scoped src="./SceneStepText.scss"></style>
