<script setup lang="ts">
import harbourOffice from '~/assets/svg/bands/harbour-office.svg'

// The legal notice (Spec 17, mockup board Legal v11): its own page in each language, linked from the footer and not
// indexed. Every value about the publisher and the host comes from content/legal.yaml; the phone number is shown here
// and nowhere else on the site.
// `annex`: the header and footer link back to the home page's sections (useHomeAnchor).
definePageMeta({ annex: true, i18n: { paths: { fr: '/mentions-legales', en: '/legal-notice' } } })

const { t, locale, mergeLocaleMessage } = useI18n()
const localePath = useLocalePath()
const lang = useLang()
const { data: legal } = await useContentData('legal')
const { data: profile } = await useContentData('profile')
// These texts add to the notice or replace a few of its sentences; nobody downloads them while they do not show.
const outreach = legal.value?.outreach ?? false
if (outreach) mergeLocaleMessage(locale.value, (locale.value === 'en' ? await import('~~/i18n/locales/legal.en.json') : await import('~~/i18n/locales/legal.fr.json')).default)

const image = useSiteImage()
usePageSeo(() => profile.value && {
  title: t('legal.title'),
  description: t('legal.lead'),
  name: profile.value.name,
  path: localePath('legal'),
  image: image.value,
})
useSeoMeta({ robots: 'noindex' })

const updated = computed(() => {
  const date = legal.value?.updated
  if (!date || date.startsWith('[')) return date
  return longDate(date, lang.value)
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
  ...outreach ? [{ id: 'contacts', label: 'legal.contacts.title' }] : [],
  { id: 'recommendations', label: 'legal.recommendations.title' },
  { id: 'question', label: 'legal.question.title' },
]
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

          <LegalPrivacy
            class="legal__section"
            :outreach="outreach"
          />

          <LazyLegalContacts
            v-if="outreach"
            class="legal__section"
            :email="legal.publisher.email"
          />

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

<style lang="scss" scoped src="./legal.scss"></style>
