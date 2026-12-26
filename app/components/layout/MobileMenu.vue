<script setup lang="ts">
// Phone menu (Spec 01, mockup board MobileMenu): a Nuxt UI modal that traps focus, Esc closes,
// focus returns to the button. Hydrated on first interaction (Spec 18 blocking time budget).
const current = inject<Ref<string | null>>('current-section', ref(null))
const { t, locale, locales, setLocale } = useI18n()
await useCvOffer()
const cvLink = useCv()
const anchor = useHomeAnchor()

const sections = useShownSections(['path', 'projects', 'skills', 'about', 'recommendations', 'posts', 'contact'] as const)
const menuOpen = ref(false)
const button = useTemplateRef<{ $el: HTMLElement }>('button')

// The sheet and its veil hang under the header (mockup `.mn`), wherever the scroll left it: on a phone it scrolls away.
watch(menuOpen, (open) => {
  const header = button.value?.$el.closest('header')
  if (open && header) document.body.style.setProperty('--menu-top', `${Math.max(0, header.getBoundingClientRect().bottom)}px`)
})
</script>

<template>
  <UModal
    v-model:open="menuOpen"
    :title="t('nav.menu')"
    :description="t('nav.label')"
    :ui="{
      overlay: 'top-(--menu-top)',
      content: 'top-(--menu-top) left-0 max-h-[calc(100dvh-var(--menu-top))] w-full max-w-none translate-x-0 translate-y-0 rounded-none border-b border-default shadow-none ring-0 sm:max-h-[calc(100dvh-var(--menu-top))]',
      header: 'sr-only',
      body: 'px-4 pt-1 pb-5 sm:px-4 sm:pt-1 sm:pb-5',
    }"
    :close="false"
  >
    <UButton
      ref="button"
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
          <NuxtLink
            :to="anchor(id)"
            :prefetch="false"
            class="flex min-h-13 items-center border-b border-default text-[1.0625rem] font-medium"
            :class="current === id ? 'text-primary' : 'text-highlighted'"
            :aria-current="current === id ? 'true' : undefined"
            @click="menuOpen = false"
          >{{ t(`nav.${id}`) }}</NuxtLink>
        </li>
      </ul>
      <div class="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-default text-sm font-medium text-highlighted">
        <span
          id="menu-lang"
          class="leading-normal"
        >{{ t('nav.language') }}</span>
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
            color="neutral"
            class="px-[.9375rem]"
            :aria-pressed="language.code === locale"
            :variant="language.code === locale ? 'solid' : 'outline'"
            @click="setLocale(language.code)"
          />
        </div>
      </div>
      <p class="mt-4 flex flex-wrap gap-2">
        <UButton
          :to="anchor('contact')"
          :prefetch="false"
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
      <!-- The header's cross is outside the dialog: this one is for assistive technology and the keyboard. -->
      <UButton
        class="sr-only focus:not-sr-only"
        variant="ghost"
        color="neutral"
        :label="t('nav.closeMenu')"
        @click="menuOpen = false"
      />
    </template>
  </UModal>
</template>
