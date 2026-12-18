<script setup lang="ts">
// Site header (Spec 01, mockup boards Main and MobileMenu): wordmark, three direct links,
// the others under "Plus", then the controls. Below 75rem a menu button opens a panel
// that traps focus; the "Plus" disclosure and the theme panel do not.
const { t, locale } = useI18n()
const lang = computed(() => locale.value as 'fr' | 'en')
const { data: cv } = await useContentData('cv')

const direct = ['path', 'projects', 'skills'] as const
const more = ['about', 'recommendations', 'posts'] as const
const moreOpen = ref(false)
</script>

<template>
  <a
    href="#content"
    class="fixed -top-16 left-4 z-60 rounded-full bg-inverted px-4 py-2.5 text-sm font-semibold text-inverted focus:top-2.5"
  >{{ t('header.skip') }}</a>
  <header class="sticky top-0 z-20 border-b border-default bg-(--site-header) backdrop-blur-sm">
    <div class="mx-auto flex min-h-14 w-full max-w-7xl flex-wrap items-center gap-x-2 gap-y-1 px-3 py-0.5 lg:min-h-16 lg:gap-x-6 lg:px-4">
      <a
        href="#top"
        class="inline-flex min-h-11 items-center font-mono text-[1.0625rem] font-semibold tracking-tight whitespace-nowrap text-highlighted"
        :aria-label="t('header.home')"
      ><span
        class="text-primary"
        aria-hidden="true"
      >~/</span>arthur-hamelin</a>

      <nav
        class="hidden gap-1 min-[75rem]:flex"
        :aria-label="t('nav.label')"
      >
        <a
          v-for="id in direct"
          :key="id"
          :href="`#${id}`"
          class="nav-link"
        >{{ t(`nav.${id}`) }}</a>
        <UPopover v-model:open="moreOpen">
          <button
            type="button"
            class="nav-link gap-1"
            :class="{ 'is-open': moreOpen }"
          >
            {{ t('nav.more') }}
            <UIcon
              name="i-lucide-chevron-down"
              class="size-4 transition-transform motion-reduce:transition-none"
              :class="{ 'rotate-180': moreOpen }"
            />
          </button>
          <template #content>
            <div
              role="group"
              :aria-label="t('nav.moreLabel')"
              class="flex w-52 flex-col gap-0.5 p-1.5"
            >
              <a
                v-for="id in more"
                :key="id"
                :href="`#${id}`"
                class="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-elevated hover:text-highlighted"
                @click="moreOpen = false"
              >{{ t(`nav.${id}`) }}</a>
            </div>
          </template>
        </UPopover>
      </nav>

      <div class="flex flex-1 flex-wrap items-center justify-end gap-1 lg:gap-x-3">
        <div class="hidden items-center gap-1 min-[75rem]:flex">
          <UButton
            to="#contact"
            variant="outline"
            :label="t('nav.contact')"
          />
          <UButton
            v-if="cv"
            :to="cv[lang].file"
            external
            variant="ghost"
            color="neutral"
            icon="i-lucide-download"
            :title="t('header.cvLabel')"
            :aria-label="t('header.cvLabel')"
            :label="t('header.cv')"
          />
        </div>
        <LangSwitch class="hidden min-[75rem]:inline-flex" />
        <ThemeSwitch />
        <LazyMobileMenu hydrate-on-interaction />
      </div>
    </div>
  </header>
</template>

<style scoped>
@reference "../assets/css/main.css";

.nav-link {
  @apply inline-flex min-h-11 cursor-pointer items-center rounded-md px-2.5 text-sm font-medium text-muted hover:bg-elevated hover:text-highlighted;
}
.nav-link.is-open {
  @apply bg-elevated text-highlighted;
}
</style>
