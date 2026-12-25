<script setup lang="ts">
// Both languages side by side (Spec 01, decision 99, mockup `.lgs`): the one being read is marked, the other one is a
// real link to the same page, so it also works without JavaScript and in a new tab. The switch itself is the router's:
// Nuxt i18n follows the route, and app/plugins/lang-cookie.client.ts stores the choice.
const { locale, locales, t } = useI18n()
const switchLocalePath = useSwitchLocalePath()

// The prerendered page does not know the query (an open project): hydration would keep the bare address in the link.
const mounted = ref(false)
onMounted(() => (mounted.value = true))

/**
 * The address of this page in the other language, with its query and its anchor once the page runs.
 * @param code The language.
 * @returns The address.
 */
function pathIn(code: 'fr' | 'en') {
  const path = switchLocalePath(code)
  return mounted.value ? path : path.replace(/[?#].*$/, '')
}
</script>

<template>
  <div
    class="lang-switch"
    role="group"
    :aria-label="t('nav.language')"
  >
    <template
      v-for="language in locales"
      :key="language.code"
    >
      <span
        v-if="language.code === locale"
        class="lang-switch__code is-current"
        aria-current="true"
        :title="language.name"
      ><span aria-hidden="true">{{ language.code }}</span><span class="sr-only">{{ language.name }}</span></span>
      <!-- Its name starts with the code it shows, so voice control users can say what they see (WCAG 2.5.3). -->
      <NuxtLink
        v-else
        class="lang-switch__code"
        :to="pathIn(language.code)"
        :prefetch="false"
        :lang="language.language"
        :hreflang="language.language"
        :aria-label="`${language.code.toUpperCase()}, ${language.name}`"
        :title="language.name"
      >{{ language.code }}</NuxtLink>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.lang-switch {
  gap: 0.125rem;
  align-items: center;
  min-height: 2.75rem;
  padding: 0.1875rem;
  border: 1px solid var(--ui-border-accented);
  border-radius: 9999px;
  background: var(--ui-bg);
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1.5;
}

.lang-switch__code {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.5rem;
  height: 2.25rem;
  padding: 0 0.625rem;
  border-radius: 9999px;
  color: var(--ui-text);
  line-height: 1;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  transition: background-color 0.15s ease, color 0.15s ease;

  &.is-current {
    background: var(--site-chip);
    color: var(--ui-primary);

    // The pale fill would not be enough with the stronger contrast of the accessibility panel.
    html.hc & {
      background: var(--ui-bg-inverted);
      color: var(--ui-text-inverted);
    }
  }
}

a.lang-switch__code {
  // A target of 44 px, wider than the drawing.
  &::before {
    position: absolute;
    inset: -0.25rem -0.125rem;
    content: "";
  }

  &:hover {
    background: var(--ui-bg-elevated);
    color: var(--ui-text-highlighted);
  }
}
</style>
