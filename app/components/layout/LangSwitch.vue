<script setup lang="ts">
// One button for the other language (Spec 11, mockup board Main): its code, named in that language. The name starts
// with the code it shows, so voice control users can say what they see (WCAG 2.5.3).
// setLocale stores the choice in the cookie, so detection never runs again.
const { locale, locales, setLocale, t } = useI18n()
const other = computed(() => locales.value.find(language => language.code !== locale.value)!)
</script>

<template>
  <UButton
    variant="ghost"
    color="neutral"
    class="min-w-11 justify-center text-[.8125rem] font-semibold tracking-wide uppercase"
    :lang="other.language"
    :aria-label="t(`lang.to.${other.code}`)"
    :title="other.name"
    @click="setLocale(other.code)"
  >
    {{ other.code }}
  </UButton>
</template>
