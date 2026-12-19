<script setup lang="ts">
import type { z } from 'zod'
import type { recommendationSchema } from '#shared/content/path'

// One recommendation as HTML (Spec 20): the quote, who signs it, then the letter. The step details use it, and the
// section and the bubbles of the scene will too. In the section, a crew member of the scene says it (mockup v3, no
// cap: the cap is Arthur's alone) and the default slot adds actions, such as the link back to the step.
type Recommendation = z.infer<typeof recommendationSchema>
const props = defineProps<{ recommendation: Recommendation, crew?: 1 | 2 | 3 | 4 }>()
const slots = useSlots()

const { locale, t } = useI18n()
const lang = computed(() => locale.value as 'fr' | 'en')

/** The quote in the page's language, else in the one its author wrote: an author's words are never translated. */
const quote = computed(() => {
  const words = props.recommendation.quote
  if (!words) return null
  const other = lang.value === 'fr' ? 'en' : 'fr'
  return words[lang.value] ? { text: words[lang.value]!, lang: lang.value } : { text: words[other]!, lang: other }
})

/** The name as the author chose it; an author who signs by role alone shows the role only. */
const name = computed(() => props.recommendation.author ?? props.recommendation.role[lang.value])

/** The letter's link text, naming its language when it is not the page's. */
const letterText = computed(() => {
  const letterLang = props.recommendation.lang
  if (!letterLang || letterLang === lang.value) return t('recs.readLetter')
  const language = new Intl.DisplayNames(lang.value, { type: 'language' }).of(letterLang) ?? letterLang
  return t('recs.readLetterIn', { language: language.toLocaleLowerCase(lang.value) })
})
</script>

<template>
  <figure
    class="recommendation"
    :class="{ 'recommendation--crew': crew }"
  >
    <blockquote
      v-if="quote"
      class="recommendation__words"
      :lang="quote.lang === lang ? undefined : quote.lang"
    >
      {{ t('recs.quote', { quote: quote.text }) }}
    </blockquote>
    <p
      v-else
      class="recommendation__words recommendation__words--letter"
    >
      {{ t('recs.letterOnly') }}
    </p>
    <figcaption class="recommendation__by">
      <svg
        v-if="crew"
        class="recommendation__crew"
        :style="{ color: `var(--site-crew-${crew})` }"
        viewBox="-9 -33 18 34"
        aria-hidden="true"
        focusable="false"
      >
        <path
          class="recommendation__legs"
          d="M-1.9 -0.9 L-1.9 -7 M1.9 -0.9 L1.9 -7"
        />
        <path
          fill="currentColor"
          d="M-5.1 -6.4 L-4.3 -18.2 Q-4 -21.6 0 -21.6 Q4 -21.6 4.3 -18.2 L5.1 -6.4 Z"
        />
        <circle
          class="recommendation__head"
          cx="0"
          cy="-26"
          r="4.5"
        />
      </svg>
      <span class="recommendation__name">{{ name }}</span>
      <span
        v-if="recommendation.author"
        class="recommendation__role"
      >{{ recommendation.role[lang] }}</span>
    </figcaption>
  </figure>
  <p
    v-if="recommendation.letter || recommendation.profile || slots.default"
    class="recommendation__actions"
  >
    <a
      v-if="recommendation.letter === 'public' && recommendation.file"
      :href="recommendation.file"
      :hreflang="recommendation.lang"
      type="application/pdf"
    >{{ letterText }}</a>
    <!-- Asking for a letter goes through the contact form; the query leaves, so the details close. -->
    <NuxtLink
      v-else-if="recommendation.letter === 'on-request'"
      :to="{ hash: '#contact' }"
      :prefetch="false"
    >{{ t('recs.onRequest') }}</NuxtLink>
    <a
      v-if="recommendation.profile"
      :href="recommendation.profile"
      rel="noopener"
    >{{ t('recs.profile', { name }) }}</a>
    <slot />
  </p>
</template>

<style lang="scss" scoped>
// Mockup v9 `.drecs .rq`: the words in a bubble with a sharp corner towards who says them, no shadow (Spec 20).
.recommendation {
  margin: 0;

  & + .recommendation__actions + .recommendation,
  & + .recommendation {
    margin-top: 1.1rem;
  }
}

.recommendation__words {
  margin: 0;
  padding: 0.75rem 0.95rem;
  border: 1px solid var(--ui-border-accented);
  border-radius: 1rem 1rem 1rem 0.25rem;
  background: var(--ui-bg);
  color: var(--ui-text-highlighted);
  font-size: 0.9375rem;
  font-style: italic;
  font-weight: 500;
  line-height: 1.55;

  &--letter {
    font-style: normal;
  }
}

.recommendation__by {
  display: flex;
  flex-wrap: wrap;
  gap: 0 0.5rem;
  margin: 0.6rem 0 0 0.3rem;
  font-size: 0.875rem;
}

.recommendation__name {
  color: var(--ui-text-highlighted);
  font-weight: 600;
}

// Mockup `.rcard`: a larger bubble, and under it the crew member, the name and the role beside them.
.recommendation--crew {
  .recommendation__words {
    position: relative;
    padding: 1rem 1.1rem;
    font-size: 1.1875rem;
    line-height: 1.4;

    // The bubble's tail, pointing down at who says it.
    &::after {
      position: absolute;
      top: 100%;
      left: 0.85rem;
      width: 0.75rem;
      height: 0.75rem;
      margin-top: -0.4rem;
      border: solid var(--ui-border-accented);
      border-width: 0 1px 1px 0;
      background: var(--ui-bg);
      content: '';
      transform: rotate(45deg);
    }

    &--letter {
      font-size: 1rem;
    }
  }

  .recommendation__by {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-content: center;
    column-gap: 0.7rem;
    margin: 0.85rem 0 0 0.45rem;
  }

  .recommendation__name {
    align-self: end;
  }

  .recommendation__role {
    align-self: start;
    font-size: 0.8125rem;
  }
}

.recommendation__crew {
  grid-row: 1 / span 2;
  width: 1.5rem;
  height: 2.85rem;
}

.recommendation__legs {
  fill: none;
  stroke: var(--scene-hull);
  stroke-width: 2.7;
  stroke-linecap: round;
}

.recommendation__head {
  fill: var(--scene-hull);
}

.recommendation__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1rem;
  margin: 0 0 0 0.3rem;

  // The slot's links come from the parent, so they need :slotted to get the same look.
  a,
  :slotted(a) {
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
}
</style>
