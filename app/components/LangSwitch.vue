<script setup lang="ts">
// One button showing the other language by its full name (Spec 11, mockup v3).
// setLocale stores the choice in the cookie, so detection never runs again.
const { locale, locales, setLocale } = useI18n()
const other = computed(() => locales.value.find(l => l.code !== locale.value)!)
</script>

<template>
  <UButton
    variant="ghost"
    color="neutral"
    :lang="other.language"
    @click="setLocale(other.code)"
  >
    {{ other.name }}
  </UButton>
</template>
