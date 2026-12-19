<script setup lang="ts">
import type { z } from 'zod'
import type { recommendationSchema } from '#shared/content/path'

// One recommendation as HTML (Spec 20): the quote, who signs it, then the letter. The step details use it, and the
// section and the bubbles of the scene will too. Nothing here is a drawing.
type Recommendation = z.infer<typeof recommendationSchema>
const props = defineProps<{ recommendation: Recommendation }>()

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
  <figure class="recommendation">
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
      <span class="recommendation__name">{{ name }}</span>
      <span v-if="recommendation.author">{{ recommendation.role[lang] }}</span>
    </figcaption>
  </figure>
  <p
    v-if="recommendation.letter || recommendation.profile"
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

.recommendation__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1rem;
  margin: 0 0 0 0.3rem;

  a {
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
