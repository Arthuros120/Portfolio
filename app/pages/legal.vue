<script setup lang="ts">
import harbourOffice from '~/assets/svg/bands/harbour-office.svg'

// The legal notice (Spec 17, mockup board Legal v11): its own page in each language, linked from the footer and not
// indexed. Every value about the publisher and the host comes from content/legal.yaml; the phone number is shown here
// and nowhere else on the site.
// `annex`: the header and footer link back to the home page's sections (useHomeAnchor).
definePageMeta({ annex: true, i18n: { paths: { fr: '/mentions-legales', en: '/legal-notice' } } })

const { t, locale } = useI18n()
const localePath = useLocalePath()
const lang = computed(() => locale.value as 'fr' | 'en')
const { data: legal } = await useContentData('legal')
const { data: profile } = await useContentData('profile')

useSeoMeta({
  title: () => `${t('legal.title')} · ${profile.value?.name ?? ''}`,
  description: () => t('legal.lead'),
  robots: 'noindex',
})

const updated = computed(() => {
  const date = legal.value?.updated
  if (!date || date.startsWith('[')) return date
  return new Intl.DateTimeFormat(locale.value, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date))
})
const mailto = computed(() => `mailto:${legal.value?.publisher.email}`)

const facts = [
  { key: 'cookie', icon: 'i-lucide-cookie' },
  { key: 'form', icon: 'i-lucide-mail' },
  { key: 'tracking', icon: 'i-lucide-eye-off' },
] as const
const contents = [
  { id: 'publisher', label: 'legal.publisher.title' },
  { id: 'host', label: 'legal.host.title' },
  { id: 'rights', label: 'legal.rights.title' },
  { id: 'cookies', label: 'legal.privacy.title' },
  { id: 'recommendations', label: 'legal.recommendations.title' },
  { id: 'question', label: 'legal.question.title' },
] as const
const rights = ['code', 'works', 'logos'] as const
</script>

<template>
  <main
    v-if="legal"
    id="content"
    class="legal"
    tabindex="-1"
    aria-labelledby="legal-title"
  >
    <PageBand :art="harbourOffice" />
    <div class="legal__wrap">
      <header class="legal__head">
        <h1
          id="legal-title"
          class="legal__title"
        >
          {{ t('legal.title') }}
        </h1>
        <p class="legal__lead">
          {{ t('legal.lead') }}
        </p>
        <p class="legal__updated">
          {{ t('legal.updated', { date: updated }) }}
        </p>
      </header>

      <ul class="legal__facts">
        <li
          v-for="fact in facts"
          :key="fact.key"
        >
          <UIcon
            :name="fact.icon"
            class="legal__fact-icon"
          />
          <div>
            <strong>{{ t(`legal.facts.${fact.key}`) }}</strong>
            <span>{{ t(`legal.facts.${fact.key}Text`) }}</span>
          </div>
        </li>
      </ul>

      <div class="legal__grid">
        <nav
          class="legal__toc"
          :aria-label="t('legal.toc')"
        >
          <p class="legal__toc-title">
            {{ t('legal.toc') }}
          </p>
          <ul>
            <li
              v-for="entry in contents"
              :key="entry.id"
            >
              <a :href="`#${entry.id}`">{{ t(entry.label) }}</a>
            </li>
          </ul>
        </nav>

        <div class="legal__main">
          <LegalParties
            :legal="legal"
            :lang="lang"
          />

          <section
            class="legal__section"
            aria-labelledby="rights"
          >
            <h2
              id="rights"
              class="legal__heading"
            >
              {{ t('legal.rights.title') }}
            </h2>
            <dl class="legal__rights">
              <div
                v-for="right in rights"
                :key="right"
              >
                <dt>{{ t(`legal.rights.${right}`) }}</dt>
                <dd>
                  <span
                    v-if="right !== 'logos'"
                    class="legal__tag"
                  >{{ t(`legal.rights.${right}Tag`) }}</span>
                  {{ t(`legal.rights.${right}Text`) }}
                </dd>
              </div>
            </dl>
          </section>

          <LegalPrivacy class="legal__section" />

          <section
            class="legal__section"
            aria-labelledby="recommendations"
          >
            <h2
              id="recommendations"
              class="legal__heading"
            >
              {{ t('legal.recommendations.title') }}
            </h2>
            <p>{{ t('legal.recommendations.text') }}</p>
          </section>

          <section
            class="legal__section"
            aria-labelledby="question"
          >
            <h2
              id="question"
              class="legal__heading"
            >
              {{ t('legal.question.title') }}
            </h2>
            <p>{{ t('legal.question.text', { email: legal.publisher.email }) }}</p>
            <p class="legal__actions">
              <UButton
                :href="mailto"
                :label="t('legal.question.write')"
                variant="outline"
                size="lg"
              />
              <NuxtLink
                class="legal__home"
                :to="localePath('index')"
              >
                <UIcon name="i-lucide-arrow-left" />{{ t('legal.question.home') }}
              </NuxtLink>
            </p>
          </section>
        </div>
      </div>
    </div>
  </main>
</template>

<style lang="scss" scoped>
// Mockup board Legal (v11), `.ml-*` and `.lg-*` rules, on the site's tokens.
.legal__wrap {
  width: min(100%, 80rem);
  margin-inline: auto;
  padding: 0 1rem 4rem;
}

.legal__head {
  max-width: 46rem;
  padding-top: 1.5rem;

  @media (width >= 40rem) {
    padding-top: 2.25rem;
  }
}

.legal__title {
  margin: 0 0 0.75rem;
  color: var(--ui-text-highlighted);
  font-size: clamp(2.25rem, 4.6vw, 3.5rem);
  line-height: 1.04;
}

.legal__lead {
  margin: 0 0 0.75rem;
  font-size: 1.0625rem;
  line-height: 1.6;
}

.legal__updated {
  margin: 0;
  color: var(--ui-text-muted);
  font-size: 0.875rem;
}

.legal__facts {
  display: grid;
  gap: 0.75rem;
  margin: 1.75rem 0 0;
  padding: 0;
  list-style: none;

  @media (width >= 48rem) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  li {
    display: flex;
    gap: 0.8rem;
    align-items: flex-start;
    padding: 1rem 1.1rem 1.05rem;
    border-radius: 0.5rem;
    background: var(--site-wash);
  }

  strong {
    display: block;
    color: var(--ui-text-highlighted);
    font-family: var(--font-title);
    font-size: 1.375rem;
    font-weight: 400;
    line-height: 1.15;
  }

  span {
    display: block;
    margin-top: 0.25rem;
    font-size: 0.875rem;
    line-height: 1.45;
  }
}

.legal__fact-icon {
  flex: none;
  width: 1.5rem;
  height: 1.5rem;
  margin-top: 0.15rem;
  color: var(--ui-primary);
}

.legal__grid {
  display: grid;
  gap: 1.75rem;
  align-items: start;
  margin-top: 2.75rem;

  @media (width >= 64rem) {
    grid-template-columns: 12.5rem minmax(0, 1fr);
    gap: 3rem;
  }
}

// A row of pills on small screens; a list that follows the reading on wide ones.
.legal__toc {
  font-size: 0.875rem;
  line-height: 1.4;

  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  a {
    display: block;
    padding: 0.3rem 0.8rem;
    border: 1px solid var(--ui-border);
    border-radius: 999px;
    color: var(--ui-text);
    text-decoration: none;

    &:hover,
    &:focus-visible {
      border-color: var(--ui-primary);
      color: var(--ui-text-highlighted);
    }
  }

  @media (width >= 64rem) {
    position: sticky;
    top: 5.5rem;

    ul {
      display: block;
      border-left: 1px solid var(--ui-border);
    }

    a {
      margin-left: -1px;
      padding: 0.35rem 0 0.35rem 0.9rem;
      border: 0;
      border-left: 2px solid transparent;
      border-radius: 0;

      &:hover,
      &:focus-visible {
        border-left-color: var(--ui-primary);
      }
    }
  }
}

.legal__toc-title {
  margin: 0 0 0.6rem;
  color: var(--ui-text-muted);
  font-size: 0.8125rem;
}

.legal__main {
  min-width: 0;
  max-width: 52rem;

  // Also in LegalPrivacy, a section of this page.
  :deep(p) {
    margin: 0.6rem 0 0;
    line-height: 1.6;
  }
}

.legal__main :deep(.legal__heading),
.legal__heading {
  margin: 0 0 0.6rem;
  color: var(--ui-text-highlighted);
  font-size: 1.625rem;
  line-height: 1.15;
}

.legal__section {
  margin-top: 2.75rem;
}

.legal__rights {
  margin: 0.25rem 0 0;

  > div {
    display: grid;
    gap: 0.25rem 1.5rem;
    padding: 0.9rem 0;
    border-top: 1px solid var(--ui-border);

    &:first-child {
      padding-top: 0.35rem;
      border-top: 0;
    }

    @media (width >= 48rem) {
      grid-template-columns: minmax(0, 15rem) minmax(0, 1fr);
    }
  }

  dt {
    color: var(--ui-text-highlighted);
    font-weight: 600;
  }

  dd {
    margin: 0;
    line-height: 1.55;
  }
}

.legal__tag {
  display: table;
  margin: 0 0 0.4rem;
  padding: 0.1rem 0.6rem;
  border: 1px solid var(--ui-border);
  border-radius: 999px;
  color: var(--ui-text-highlighted);
  font-size: 0.8125rem;
  line-height: 1.5;
  white-space: nowrap;
}

.legal__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem 1.25rem;
  align-items: center;
  margin-top: 1.1rem !important;
}

.legal__home {
  display: inline-flex;
  gap: 0.4rem;
  align-items: center;
  min-height: 2.75rem;
  color: var(--ui-primary);
  font-weight: 600;
}
</style>
