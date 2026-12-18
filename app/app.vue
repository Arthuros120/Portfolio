<script setup lang="ts">
import { en, fr } from '@nuxt/ui/locale'

const { locale, locales } = useI18n()
useHead(() => ({ htmlAttrs: { lang: locales.value.find(l => l.code === locale.value)?.language } }))
// Nuxt UI's own strings (close buttons…) follow the site language.
const uiLocale = computed(() => (locale.value === 'en' ? en : fr))
</script>

<template>
  <UApp :locale="uiLocale">
    <AppHeader />
    <NuxtPage />
    <AppFooter />
    <TripLayer />
    <DevPlaceholderBadge v-if="$nuxt.isDev" />
  </UApp>
</template>
