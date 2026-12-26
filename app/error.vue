<script setup lang="ts">
import type { NuxtError } from '#app'
import { en, fr } from '@nuxt/ui/locale'
import AppFooter from '~/components/layout/AppFooter.vue'
import AppHeader from '~/components/layout/AppHeader.vue'
import { canRetry, errorPageFor } from '~/utils/errorPages'

// The in-app error page (Spec 15, mockup board Erreur): the 404 of an unknown address, in the active language, and any
// error the app meets after loading. The 500, 403 and 503 pages the server sends are static files of their own
// (shared/errors/staticPages.ts); this page draws the same bands and says the same words.
const props = defineProps<{ error: NuxtError }>()

const { t, locale, locales } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const code = computed(() => errorPageFor(props.error.statusCode ?? 500))
const { data: legal } = await useContentData('legal')

useHead(() => ({ htmlAttrs: { lang: locales.value.find(language => language.code === locale.value)?.language } }))
useSeoMeta({ title: () => `${t(`error.${code.value}.title`)} · Arthur Hamelin`, robots: 'noindex' })
const uiLocale = computed(() => (locale.value === 'en' ? en : fr))
</script>

<template>
  <SiteApp :locale="uiLocale">
    <AppHeader />
    <main
      id="content"
      class="error-page"
      tabindex="-1"
      aria-labelledby="error-title"
    >
      <!-- Lazy: the error page ships with the entry, its drawing only with an error. -->
      <LazyErrorBand :code="code" />
      <div class="error-page__body">
        <p class="error-page__code">
          {{ t('error.code', { code }) }}
        </p>
        <h1
          id="error-title"
          class="error-page__title"
        >
          {{ t(`error.${code}.title`) }}
        </h1>
        <p class="error-page__text">
          {{ t(`error.${code}.text`, { email: legal?.publisher.email }) }}
        </p>
        <p class="error-page__actions">
          <UButton
            v-if="canRetry(code)"
            :href="route.fullPath"
            external
            :label="t(`error.${code}.action`)"
            size="xl"
          />
          <UButton
            :to="localePath('index')"
            :label="t('error.home')"
            :variant="canRetry(code) ? 'outline' : 'solid'"
            size="xl"
          />
        </p>
      </div>
    </main>
    <AppFooter />
    <!-- Here too: the wave that leaves this page is the same one that app.vue lowers on the next. -->
    <PageWave />
  </SiteApp>
</template>

<style lang="scss" scoped>
@use "~/assets/scss/mixins" as *;

// Mockup `.er`: the footer stays at the bottom of the screen, whose rest is the header's and the footer's height.
.error-page {
  box-sizing: border-box;
  min-height: calc(100vh - 21.75rem);

  @media (width >= 40rem) {
    min-height: calc(100vh - 15.1rem);
  }
}

// Mockup `.er-*`: the words under the band, centred.
.error-page__body {
  width: min(100%, 40rem);
  margin-inline: auto;
  padding: 1.5rem 1rem 4rem;
  text-align: center;

  @media (width >= 40rem) {
    padding-top: 2.25rem;
  }
}

.error-page__code {
  margin: 0 0 0.35rem;
  color: var(--ui-text-muted);
  font-size: 0.875rem;
  font-weight: 500;
}

.error-page__title {
  @include section-title;
}

.error-page__text {
  @include section-lead;

  margin-inline: auto;
  overflow-wrap: anywhere;
}

.error-page__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  justify-content: center;
  margin: 0;
}
</style>
