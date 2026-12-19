<script setup lang="ts">
// Phone menu (Spec 01, mockup board MobileMenu): a Nuxt UI modal that traps focus, Esc closes,
// focus returns to the button. Hydrated on first interaction (Spec 18 blocking time budget).
const { t, locale, locales, setLocale } = useI18n()
await useContentData('cv')
const cvLink = useCv()
const anchor = useHomeAnchor()

const sections = useShownSections(['path', 'projects', 'skills', 'about', 'recommendations', 'posts', 'contact'] as const)
const menuOpen = ref(false)
</script>

<template>
  <UModal
    v-model:open="menuOpen"
    :title="t('nav.menu')"
    :ui="{ content: 'top-14 max-w-none translate-y-0 rounded-none sm:max-w-none' }"
  >
    <UButton
      class="nav-full:hidden"
      variant="ghost"
      color="neutral"
      :icon="menuOpen ? 'i-lucide-x' : 'i-lucide-menu'"
      :aria-label="t('nav.openMenu')"
      :class="{ 'bg-elevated': menuOpen }"
    />
    <template #body>
      <ul>
        <li
          v-for="id in sections"
          :key="id"
        >
          <a
            :href="anchor(id)"
            class="flex min-h-13 items-center border-b border-default text-[1.0625rem] font-medium text-highlighted"
            @click="menuOpen = false"
          >{{ t(`nav.${id}`) }}</a>
        </li>
      </ul>
      <div class="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-default text-sm font-medium text-highlighted">
        <span id="menu-lang">{{ t('nav.language') }}</span>
        <div
          role="group"
          aria-labelledby="menu-lang"
          class="flex gap-1"
        >
          <UButton
            v-for="language in locales"
            :key="language.code"
            :lang="language.language"
            :label="language.name"
            :aria-pressed="language.code === locale"
            :variant="language.code === locale ? 'solid' : 'outline'"
            @click="setLocale(language.code)"
          />
        </div>
      </div>
      <p class="mt-4 flex flex-wrap gap-2">
        <UButton
          to="#contact"
          class="flex-[1_1_9rem] justify-center"
          :label="t('header.contactMe')"
          @click="menuOpen = false"
        />
        <UButton
          v-if="cvLink"
          :to="cvLink.file"
          external
          :download="cvLink.fileName"
          variant="outline"
          color="neutral"
          class="flex-[1_1_9rem] justify-center"
          icon="i-lucide-download"
          :label="cvLink.label"
        />
      </p>
    </template>
  </UModal>
</template>
