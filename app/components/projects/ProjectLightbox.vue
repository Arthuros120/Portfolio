<script setup lang="ts">
import type { Collections } from '@nuxt/content'

type Media = Collections['projects']['projects'][number]['media']

// The lightbox above a project (Spec 05, mockup board EtatVisionneuse): one image or video at full size, driven by
// `&image=<n>` (Spec 02), on the dark theme whatever the site's. Esc or Back closes it before the project; the arrows
// go through the media without adding history entries. Leaving unmounts the video, which stops it.
const props = defineProps<{ media: Media, title: string }>()

const { locale, t } = useI18n()
const route = useRoute()
const router = useRouter()
const lang = computed(() => locale.value as 'fr' | 'en')
const index = computed(() => {
  const number = Number(route.query.image)
  return Number.isInteger(number) && number >= 1 && number <= props.media.length ? number - 1 : null
})
const item = computed(() => (index.value === null ? null : props.media[index.value]!))

/** Closes the lightbox: Back when its history entry is ours, so the project stays open under it. */
function close() {
  const { image: _image, ...query } = route.query
  const closed = router.resolve({ query, hash: route.hash })
  if (window.history.state?.back === closed.fullPath) router.back()
  else router.replace(closed)
}

/**
 * Shows another media item, in place of this one.
 * @param step 1 for the next, -1 for the previous; the ends wrap around.
 */
function go(step: number) {
  if (index.value === null) return
  const next = (index.value + step + props.media.length) % props.media.length
  router.replace({ query: { ...route.query, image: String(next + 1) }, hash: route.hash })
}

const isOpen = computed({
  get: () => item.value !== null,
  set: (value) => {
    if (!value) close()
  },
})

/**
 * The arrow keys go through the media while the lightbox is open, unless a video's own controls have the focus.
 * @param event The key pressed.
 */
function onKey(event: KeyboardEvent) {
  if (!item.value || event.target instanceof HTMLVideoElement || props.media.length < 2) return
  if (event.key === 'ArrowRight') go(1)
  else if (event.key === 'ArrowLeft') go(-1)
}

// The dialog's focus can sit on its own frame, outside this component's elements: listen on the document.
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <UModal
    v-model:open="isOpen"
    fullscreen
    :title="t('lightbox.label')"
    :description="title"
    :ui="{ content: 'dark lightbox bg-default text-default', header: 'sr-only', body: 'p-0 sm:p-0 flex flex-col' }"
  >
    <template #body>
      <div
        v-if="item"
        class="lightbox__frame"
      >
        <div class="lightbox__top">
          <p
            class="lightbox__count"
            aria-live="polite"
          >
            {{ t('lightbox.count', { index: index! + 1, total: media.length }) }}
          </p>
          <UButton
            variant="ghost"
            color="neutral"
            icon="i-lucide-x"
            :aria-label="t('lightbox.close')"
            @click="close"
          />
        </div>
        <figure class="lightbox__figure">
          <!-- Spec 05 video rules: native controls, a poster, nothing downloaded before play, never autoplay. -->
          <video
            v-if="'video' in item"
            :key="item.video"
            class="lightbox__media"
            :src="item.video"
            :poster="item.poster"
            controls
            preload="none"
            playsinline
          >
            <track
              v-if="item.captions?.[lang]"
              kind="captions"
              :src="item.captions[lang]"
              :srclang="lang"
              :label="t('lightbox.captions')"
              default
            >
          </video>
          <img
            v-else
            :key="item.image"
            class="lightbox__media"
            :src="item.image"
            :alt="item.alt[lang]"
          >
          <figcaption class="lightbox__caption">
            {{ item.alt[lang] }}
          </figcaption>
        </figure>
        <template v-if="media.length > 1">
          <UButton
            class="lightbox__arrow lightbox__arrow--previous"
            variant="outline"
            color="neutral"
            icon="i-lucide-chevron-left"
            :aria-label="t('lightbox.previous')"
            @click="go(-1)"
          />
          <UButton
            class="lightbox__arrow lightbox__arrow--next"
            variant="outline"
            color="neutral"
            icon="i-lucide-chevron-right"
            :aria-label="t('lightbox.next')"
            @click="go(1)"
          />
        </template>
      </div>
    </template>
  </UModal>
</template>

<style lang="scss" scoped>
// Mockup `.lb-x`: the count and the close button on top, the media centred, the arrows on the sides from 48rem and
// at the bottom on a phone.
.lightbox__frame {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 100%;
  padding: 0.5rem 1rem 1.25rem;
}

.lightbox__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: 3rem;
}

.lightbox__count {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.8125rem;
}

.lightbox__figure {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 0;
  margin: 0;
  padding: 0.5rem 0 4rem;

  @media (min-width: 48rem) {
    padding: 0.5rem 4rem;
  }
}

.lightbox__media {
  display: block;
  max-width: min(100%, 60rem);
  max-height: 75vh;
  border: 1px solid var(--ui-border-accented);
  border-radius: 0.5rem;
  background: var(--site-tint);
}

.lightbox__caption {
  max-width: 44rem;
  margin: 0.75rem auto 0;
  color: var(--ui-text-highlighted);
  font-size: 0.9375rem;
  line-height: 1.5;
  text-align: center;
  text-wrap: pretty;
}

.lightbox__arrow {
  position: absolute;
  bottom: 1rem;
  justify-content: center;
  width: 3rem;
  height: 3rem;

  &--previous {
    left: 1rem;
  }

  &--next {
    right: 1rem;
  }

  @media (min-width: 48rem) {
    top: 50%;
    bottom: auto;
    margin-top: -1.5rem;
  }
}
</style>
