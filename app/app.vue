<script setup lang="ts">
const { locale, locales } = useI18n()
useHead(() => ({ htmlAttrs: { lang: locales.value.find(l => l.code === locale.value)?.language } }))
</script>

<template>
  <UApp>
    <LangSwitch />
<<<<<<< HEAD
    <ThemeSwitch />
=======
>>>>>>> origin/dev
    <NuxtPage />
    <DevPlaceholderBadge v-if="$nuxt.isDev" />
  </UApp>
</template>
