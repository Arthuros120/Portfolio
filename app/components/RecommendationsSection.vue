<script setup lang="ts">
import type { Step } from '#shared/content/path'
import { recommendationsOf } from '#shared/content/steps'

// “Paroles d’équipage” (Spec 20, mockup v3): every recommendation of the path, one card each, said by a crew member
// of the scene, with the link back to its step. The page leaves the section out when there is none.
const props = defineProps<{ path: Step[] }>()
const { locale, t } = useI18n()
const lang = computed(() => locale.value as 'fr' | 'en')
const cards = computed(() => recommendationsOf(props.path))

/**
 * The crew member who says a card: the four of the scene in turn (mockup `.rcard:nth-child(4n+…)`).
 * @param index The card's position.
 * @returns The crew number, 1 to 4.
 */
function crewOf(index: number): 1 | 2 | 3 | 4 {
  return (index % 4 + 1) as 1 | 2 | 3 | 4
}
</script>

<template>
  <div class="recommendations">
    <SectionWave :step="4" />
    <h2
      id="recommendations-title"
      class="recommendations__title"
    >
      {{ t('recsSection.title') }}
    </h2>
    <p class="recommendations__lead">
      {{ t('recsSection.lead') }}
    </p>
    <ul class="recommendations__cards">
      <li
        v-for="(card, index) in cards"
        :key="`${card.step.id}-${index}`"
        class="recommendations__card"
      >
        <RecommendationFigure
          :recommendation="card.recommendation"
          :crew="crewOf(index)"
        >
          <NuxtLink
            :to="{ query: { step: card.step.id } }"
            :prefetch="false"
          >
            {{ t('recsSection.step', { name: (card.step.short ?? card.step.title)[lang] }) }}
          </NuxtLink>
        </RecommendationFigure>
      </li>
    </ul>
  </div>
</template>

<style lang="scss" scoped>
.recommendations {
  width: min(100%, 80rem);
  margin-inline: auto;
  padding: 1.75rem 1rem 3rem;
}

.recommendations__title {
  margin: 0 0 0.75rem;
  color: var(--ui-text-highlighted);
  font-size: clamp(2.25rem, 4.6vw, 3.5rem);
  line-height: 1.04;
  text-wrap: balance;
}

.recommendations__lead {
  max-width: 44rem;
  margin: 0 0 1.75rem;
  font-size: 1.0625rem;
  line-height: 1.6;
}

// Mockup `.recs`: one, two then three columns; the bubbles carry no card and no shadow (Spec 20).
.recommendations__cards {
  display: grid;
  gap: 1.5rem 1rem;
  margin: 0;
  padding: 0;
  list-style: none;

  @media (min-width: 40rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (min-width: 64rem) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.recommendations__card {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
</style>
