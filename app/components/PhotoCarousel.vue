<script setup lang="ts">
import type { Content } from '#shared/content/schemas'

type Photos = Content['interests']['photos']

// The photos of Arthur in the about section (Spec 08, mockup v4): a scroll-snapped strip that the fingers swipe,
// two buttons for the keyboard and a counter read as text. Nothing moves by itself.
const props = defineProps<{ photos: Photos }>()
const { locale, t } = useI18n()
const lang = computed(() => locale.value as 'fr' | 'en')
// While the photos are missing, three dashed frames stand in for them, as in the mockup; the guard of Spec 14 keeps
// the marker out of production.
const slides = computed(() => Array.isArray(props.photos)
  ? props.photos.map(photo => ({ image: photo.image, label: photo.alt[lang.value] }))
  : [1, 2, 3].map(number => ({ image: undefined, label: t('about.photoToProvide', { number }) })))
const track = ref<HTMLUListElement>()
const current = ref(0)
const atStart = computed(() => current.value === 0)
const atEnd = computed(() => current.value === slides.value.length - 1)

/**
 * The width of one move of the strip: a slide and the gap after it.
 * @param strip The strip.
 * @returns That width in pixels, at least 1.
 */
function stride(strip: HTMLUListElement): number {
  const [first, second] = strip.children as unknown as HTMLElement[]
  return Math.max(1, second && first ? second.offsetLeft - first.offsetLeft : strip.clientWidth)
}

/** Follows the swipe, so the counter and the buttons tell where the strip stands. */
function follow() {
  if (track.value) current.value = Math.round(track.value.scrollLeft / stride(track.value))
}

/**
 * Brings the previous or next photo into view; at either end, nothing happens (the buttons stay focusable).
 * @param delta -1 for the previous photo, 1 for the next one.
 */
function move(delta: number) {
  const strip = track.value
  const target = current.value + delta
  if (!strip || target < 0 || target >= slides.value.length) return
  current.value = target
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion')
  strip.scrollTo({ left: target * stride(strip), behavior: still ? 'instant' : 'smooth' })
}
</script>

<template>
  <div
    class="carousel"
    role="group"
    :aria-roledescription="t('about.carousel')"
    :aria-label="t('about.photos')"
  >
    <!-- Focusable: the strip scrolls, and the keyboard must reach it like a pointer does (WCAG 2.1.1). -->
    <ul
      ref="track"
      class="carousel__track"
      tabindex="0"
      @scroll.passive="follow"
    >
      <li
        v-for="(slide, index) in slides"
        :key="index"
        class="carousel__slide"
        :aria-hidden="index === current ? undefined : 'true'"
      >
        <img
          v-if="slide.image"
          class="carousel__photo"
          :src="slide.image"
          :alt="slide.label"
          loading="lazy"
          decoding="async"
        >
        <div
          v-else
          class="carousel__photo carousel__photo--waiting"
        >
          {{ slide.label }}
        </div>
      </li>
    </ul>
    <div
      v-if="slides.length > 1"
      class="carousel__controls"
    >
      <UButton
        variant="outline"
        color="neutral"
        icon="i-lucide-chevron-left"
        :aria-label="t('about.previous')"
        :aria-disabled="atStart"
        @click="move(-1)"
      />
      <p
        class="carousel__count"
        aria-live="polite"
      >
        <span class="sr-only">{{ t('about.photo') }} </span>{{ t('about.count', { current: current + 1, total: slides.length }) }}
      </p>
      <UButton
        variant="outline"
        color="neutral"
        icon="i-lucide-chevron-right"
        :aria-label="t('about.next')"
        :aria-disabled="atEnd"
        @click="move(1)"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
// Mockup `.ph*`: one photo in view, 4:5, swiped or moved with the buttons; centred on phones (Spec 08).
.carousel {
  width: 100%;
  max-width: 19rem;
  margin-inline: auto;

  @media (min-width: 64rem) {
    margin-inline: 0;
  }
}

.carousel__track {
  position: relative;
  display: flex;
  gap: 1rem;
  margin: 0;
  padding: 0;
  overflow-x: auto;
  list-style: none;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  // The page keeps its vertical scroll: only the strip's own sideways swipe stays in the strip.
  overscroll-behavior-x: contain;

  &::-webkit-scrollbar {
    display: none;
  }
}

.carousel__slide {
  flex: 0 0 100%;
  min-width: 0;
  scroll-snap-align: center;
}

.carousel__photo {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 5;
  border-radius: 1.25rem;
  object-fit: cover;

  &--waiting {
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    padding: 1rem;
    border: 2px dashed var(--ui-border-accented);
    background: var(--ui-bg-elevated);
    color: var(--ui-text-muted);
    font-size: 0.875rem;
    font-weight: 700;
    text-align: center;
  }
}

.carousel__controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-top: 0.9rem;

  :deep(button) {
    justify-content: center;
    min-width: 2.75rem;
    min-height: 2.75rem;
  }

  :deep(button[aria-disabled='true']) {
    cursor: default;
    opacity: 0.5;
  }
}

.carousel__count {
  min-width: 3rem;
  margin: 0;
  color: var(--ui-text-highlighted);
  font-weight: 600;
  text-align: center;
}
</style>
