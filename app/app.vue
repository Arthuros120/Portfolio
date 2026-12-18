<script setup lang="ts">
import { en, fr } from '@nuxt/ui/locale'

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
  <UApp :locale="uiLocale">
    <AppHeader />
    <NuxtPage />
    <AppFooter />
    <TripLayer />
    <LazyCookieNotice
      v-if="cookieNotice"
      @close="cookieNotice = false"
    />
    <DevPlaceholderBadge v-if="$nuxt.isDev" />
  </UApp>
</template>
