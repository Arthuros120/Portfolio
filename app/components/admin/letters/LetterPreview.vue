<script setup lang="ts">
import type { LetterDraft, LetterSender } from '#shared/admin/letterRows'

// The page of the letter as it prints, made smaller to stand beside the fields (mockup V2 board AdminLettre).
defineProps<{ letter: LetterDraft, recipient: string[], sender: LetterSender, date: Date }>()
const emit = defineEmits<{ measured: [room: { extraLines: number, linesLeft: number }] }>()
const { t } = useI18n()

/** The width of an A4 page on a screen, in pixels. */
const PAGE_WIDTH = 794
const frame = useTemplateRef('frame')
const scale = ref(1)
/** Fits the page in its frame. */
const fit = () => {
  scale.value = (frame.value?.clientWidth ?? PAGE_WIDTH) / PAGE_WIDTH
}
let observer: ResizeObserver | undefined
onMounted(() => {
  observer = new ResizeObserver(fit)
  observer.observe(frame.value!)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <section
    class="preview"
    :aria-label="t('admin.letters.preview.title')"
  >
    <p class="preview__bar">
      {{ t('admin.letters.preview.note') }}
    </p>
    <div class="preview__ground">
      <!-- A picture of the page: its headings and its links are not those of this screen. -->
      <div
        ref="frame"
        class="preview__frame"
        aria-hidden="true"
        inert
      >
        <div
          class="preview__page"
          :style="{ transform: `scale(${scale})` }"
        >
          <LetterPage
            v-bind="{ letter, recipient, sender, date }"
            @measured="room => emit('measured', room)"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.preview {
  overflow: hidden;
  border: 1px solid var(--ui-border);
  border-radius: 0.75rem;
  background: var(--ui-bg-elevated);
}

.admin .preview__bar {
  display: flex;
  align-items: center;
  margin: 0;
  padding: 0.5rem 0.625rem;
  border-bottom: 1px solid var(--ui-border);
  background: var(--ui-bg);
  color: var(--ui-text-muted);
  font-size: 0.8125rem;
}

.preview__ground {
  padding: 0.875rem;
}

.preview__frame {
  width: 31.75rem;
  max-width: 100%;
  aspect-ratio: 794 / 1123;
  margin: 0 auto;
  overflow: hidden;
  border: 1px solid var(--ui-border-accented);
  border-radius: 0.375rem;
  background: var(--paper);

  @media (width <= 43.75rem) {
    width: 20.375rem;
  }
}

.preview__page {
  width: 210mm;
  transform-origin: 0 0;
}
</style>
