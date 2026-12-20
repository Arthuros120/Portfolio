<script setup lang="ts">
import { en, fr } from '@nuxt/ui/locale'
import AppFooter from '~/components/layout/AppFooter.vue'
import AppHeader from '~/components/layout/AppHeader.vue'

// Header and footer hydrate after the page, each in a task of its own, so the first hydration stays short (issue 102).
// The header is already rendered; it answers clicks once the browser is idle, a few milliseconds after load.
const IdleFooter = hydrateWhenIdle(AppFooter)
const IdleHeader = hydrateWhenIdle(AppHeader)

const { locale } = useI18n()
// lang on <html>, hreflang fr / en / x-default and a canonical without the modal parameters (Spec 15).
const localeHead = useLocaleHead({ seo: true })
useHead(() => ({ htmlAttrs: localeHead.value.htmlAttrs, link: localeHead.value.link, meta: localeHead.value.meta }))
// Nuxt UI's own strings (close buttons…) follow the site language.
const uiLocale = computed(() => (locale.value === 'en' ? en : fr))
// Language cookie notice, on a first visit only (Spec 17); loaded after mount, so it costs no first-load JS.
const cookieNotice = ref(false)
onMounted(() => {
  cookieNotice.value = !localStorage.getItem('cookie-notice')
})
</script>

<template>
  <UApp
    :locale="uiLocale"
    :toaster="null"
  >
    <IdleHeader />
    <NuxtPage />
    <IdleFooter />
    <TripLayer />
    <LazyCookieNotice
      v-if="cookieNotice"
      @close="cookieNotice = false"
    />
    <DevPlaceholderBadge v-if="$nuxt.isDev" />
  </UApp>
</template>
