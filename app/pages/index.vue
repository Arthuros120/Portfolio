<script setup lang="ts">
const { locale, t } = useI18n()
const lang = computed(() => locale.value as 'fr' | 'en')
const { data: profile } = await useContentData('profile')
useSeoMeta({ title: () => profile.value?.name, description: () => profile.value?.summary[lang.value] })
</script>

<template>
  <main
    v-if="profile"
    id="content"
    tabindex="-1"
  >
    <h1>{{ profile.name }}</h1>
    <p>{{ t('hero.roleIn', { role: profile.role[lang], city: profile.location[lang] }) }}</p>
  </main>
</template>
