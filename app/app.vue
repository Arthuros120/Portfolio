<script setup lang="ts">
import { en, fr } from '@nuxt/ui/locale'
import AppFooter from '~/components/AppFooter.vue'
import AppHeader from '~/components/AppHeader.vue'

// Header and footer hydrate after the page, each in a task of its own, so the first hydration stays short (issue 102).
// The header is already rendered; it answers clicks once the browser is idle, a few milliseconds after load.
const IdleFooter = hydrateWhenIdle(AppFooter)
const IdleHeader = hydrateWhenIdle(AppHeader)

const { locale, locales } = useI18n()
useHead(() => ({ htmlAttrs: { lang: locales.value.find(language => language.code === locale.value)?.language } }))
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
