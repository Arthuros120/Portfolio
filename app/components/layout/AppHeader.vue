<script setup lang="ts">
// Site header (Spec 01, mockup boards Main and MobileMenu): wordmark, three direct links,
// the others under "Plus", then the controls. Below 75rem a menu button opens a panel
// that traps focus; the "Plus" disclosure and the theme panel do not.
const { t } = useI18n()
const cvLink = useCv()
const anchor = useHomeAnchor()

const direct = ['path', 'projects', 'skills'] as const
const more = useShownSections(['about', 'recommendations', 'posts'] as const)
const dockedLine = useHeaderDock(useTemplateRef<HTMLElement>('header'), useTemplateRef<HTMLElement>('dock'))
// The boat pulled along the line grows a little under the hand (Spec 25).
const { docked } = dockedLine
const held = ref(false)
const moreOpen = ref(false)
// The section being read: its link is marked, and "Plus" when it holds it (mockup board Main, issue 180).
const { current, starts } = useCurrentSection()
// Not a prop of the phone menu: one that changes as the page scrolls would load its code before the first touch.
provide('current-section', current)
const moreCurrent = computed(() => more.value.some(id => id === current.value))
</script>

<template>
  <a
    href="#content"
    class="fixed -top-16 left-4 z-60 rounded-full bg-inverted px-4 py-2.5 text-sm font-semibold text-inverted focus:top-2.5"
  >{{ t('header.skip') }}</a>
  <header
    ref="header"
    class="site-header relative z-20 border-b border-default bg-(--site-header) sm:sticky sm:backdrop-blur-sm sm:top-0"
  >
    <div class="mx-auto flex min-h-14 w-full max-w-7xl flex-wrap items-center gap-x-2 gap-y-1 px-3 py-0.5 sm:min-h-16 sm:gap-x-6 sm:px-4">
      <NuxtLink
        :to="anchor('top')"
        :prefetch="false"
        class="inline-flex min-h-11 items-center font-mono text-[1.0625rem] font-semibold tracking-tight whitespace-nowrap text-highlighted before:text-primary before:content-['~/'/'']"
        :aria-label="t('header.home')"
      >arthur-hamelin</NuxtLink>

      <nav
        class="hidden gap-1 nav-full:flex"
        :aria-label="t('nav.label')"
      >
        <NuxtLink
          v-for="id in direct"
          :key="id"
          :to="anchor(id)"
          :prefetch="false"
          class="nav-link"
          :class="{ 'is-current': current === id }"
          :aria-current="current === id ? 'true' : undefined"
        >{{ t(`nav.${id}`) }}</NuxtLink>
        <UPopover
          v-model:open="moreOpen"
          :content="{ align: 'start' }"
        >
          <button
            type="button"
            class="nav-link gap-1"
            :class="{ 'is-open': moreOpen, 'is-current': moreCurrent }"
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
              <NuxtLink
                v-for="id in more"
                :key="id"
                :to="anchor(id)"
                :prefetch="false"
                class="flex min-h-11 items-center rounded-lg px-3 text-sm/normal font-medium hover:bg-elevated hover:text-highlighted"
                :class="{ 'bg-elevated text-highlighted': current === id }"
                :aria-current="current === id ? 'true' : undefined"
                @click="moreOpen = false"
              >{{ t(`nav.${id}`) }}</NuxtLink>
            </div>
          </template>
        </UPopover>
      </nav>

      <div class="flex flex-1 flex-wrap items-center justify-end gap-1 lg:gap-x-3">
        <div class="hidden items-center gap-1 nav-full:flex">
          <UButton
            :to="anchor('contact')"
            :prefetch="false"
            variant="outline"
            color="neutral"
          >
            {{ t('nav.contact') }}
          </UButton>
          <UButton
            v-if="cvLink"
            :to="cvLink.file"
            external
            :download="cvLink.fileName"
            variant="ghost"
            color="neutral"
            icon="i-lucide-download"
            :title="cvLink.label"
            :aria-label="cvLink.label"
            :label="t('header.cv')"
          />
        </div>
        <LangSwitch class="hidden nav-full:inline-flex" />
        <ThemeSwitch />
        <LazyA11yPanel hydrate-on-interaction />
        <LazyMobileMenu hydrate-on-interaction />
      </div>
    </div>
    <div
      ref="dock"
      class="hp"
      aria-hidden="true"
    >
      <div class="hp-in">
        <!-- Its own box: the boat grows under the hand while the box sails. -->
        <span
          class="hp-b"
          :class="{ 'is-held': held }"
        ><SvgoBoat class="block" /></span>
        <!-- Drawn at the first docking. Its 1 KB comes with the page: apart, it took two requests (issue 231). -->
        <BoatScrollbar
          v-if="docked"
          v-model:held="held"
          :dock="dockedLine"
          :starts="starts"
          :current="current"
        />
      </div>
    </div>
  </header>
</template>

<style lang="scss" scoped>
// The docked wave line (mockup v7 `.hp`), driven by useHeaderDock. The boat moves with `transform` and the line
// behind it with `clip-path`: a change of `left` or `width` would lay the header out at each scroll frame (Spec 18).
$wave: 12px;

.hp {
  display: none;
  position: fixed;
  top: 0;
  right: 0;
  left: 0;
  height: 31px;
  pointer-events: none;

  &::before {
    content: "";
    position: absolute;
    inset: 0;
    background: var(--ui-bg);
    opacity: var(--hp-o, 1);
  }

  @media (min-width: 40rem) {
    position: absolute;
    top: auto;
    bottom: 0;
    height: 14px;

    &::before {
      display: none;
    }
  }
}

.hp-in {
  position: absolute;
  bottom: 0;
  left: var(--hp-x, 1rem);
  width: var(--hp-w, calc(100% - 2rem));
  height: $wave;
  transform: translateY(var(--hp-y, 0px));

  @media (min-width: 40rem) {
    transform: translateY(calc(var(--hp-y, 0px) + 13px * (1 - var(--hp-o, 1))));
  }

  // The way ahead, then the way done over it, as on the sections' wave lines.
  &::before,
  &::after {
    position: absolute;
    inset: 0;
    background: var(--ui-border-accented);
    content: "";
    mask: var(--site-wave-line) 0 0 / 50px $wave repeat-x;
  }

  &::after {
    background: var(--site-sail);
    mask-image: var(--site-wave-line-done);
    clip-path: inset(0 calc(100% - var(--hp-s, 0px)) 0 0);
  }
}

.hp-b {
  position: absolute;
  bottom: 1px;
  left: 0;
  z-index: 1;
  width: 2.1rem;
  height: auto;
  transform-origin: 50% 100%;
  transform: translateX(var(--hp-b, 0px)) scale(var(--hp-k, 0.55));

  :deep(svg) {
    transform-origin: 50% 100%;
    transition: transform 0.15s;

    @media (prefers-reduced-motion: reduce) { transition: none; }
  }

  &.is-held :deep(svg) {
    transform: scale(1.3);
  }
}

.nav-link {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  padding-inline: 0.625rem;
  border-radius: var(--radius-md);
  color: var(--ui-text-muted);
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.5;
  cursor: pointer;

  &:hover,
  &.is-open,
  &.is-current {
    background: var(--ui-bg-elevated);
    color: var(--ui-text-highlighted);
  }
}
</style>
