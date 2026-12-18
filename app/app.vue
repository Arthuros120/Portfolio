<script setup lang="ts">
const { locale, locales } = useI18n()
useHead(() => ({ htmlAttrs: { lang: locales.value.find(l => l.code === locale.value)?.language } }))
</script>

<template>
  <UApp>
    <LangSwitch />
    <ThemeSwitch />
    <NuxtPage />
    <DevPlaceholderBadge v-if="$nuxt.isDev" />
  </UApp>
</template>
