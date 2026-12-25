<script setup lang="ts">
import type { CvLink } from '~/composables/content/useCv'

// “Autres formats”, beside the download of the CV (Spec 23, mockup V2 board EtatCV): the three other files, plain links in
// a native disclosure, so that all of it works without JavaScript. The script only closes it as a menu closes.
defineProps<{ links: CvLink[] }>()
const { t } = useI18n()
const root = useTemplateRef('root')

/** Closes the list. */
function close() {
  if (root.value) root.value.open = false
}

/** Closes the list and hands the focus back to its button. */
function leave() {
  if (!root.value?.open) return
  close()
  root.value.querySelector('summary')?.focus()
}

/**
 * Closes the list when the pointer goes down or the focus goes elsewhere.
 * @param event The event.
 */
function closeOutside(event: Event) {
  if (event.target instanceof Node && !root.value?.contains(event.target)) close()
}
onMounted(() => {
  document.addEventListener('pointerdown', closeOutside)
  document.addEventListener('focusin', closeOutside)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', closeOutside)
  document.removeEventListener('focusin', closeOutside)
})
</script>

<template>
  <details
    ref="root"
    class="formats"
    @keydown.esc="leave"
  >
    <summary class="formats__button">
      {{ t('cv.others') }}<UIcon
        name="i-lucide-chevron-down"
        aria-hidden="true"
      />
    </summary>
    <ul class="formats__list">
      <li
        v-for="link in links"
        :key="link.id"
      >
        <a
          :href="link.file"
          :download="link.fileName"
          @click="close"
        >
          <UIcon
            name="i-lucide-file-text"
            aria-hidden="true"
          />
          <span>
            <span class="formats__name">{{ t(`cv.formats.${link.kind}`) }}</span>
            <small>{{ t(`cv.styles.${link.style}`) }} · {{ link.details }}</small>
          </span>
        </a>
      </li>
    </ul>
  </details>
</template>

<style lang="scss" scoped>
.formats {
  position: relative;
  display: inline-block;
}

.formats__button {
  display: inline-flex;
  gap: 0.375rem;
  align-items: center;
  min-height: 2.75rem;
  padding: 0.375rem 1rem;
  border: 1px solid var(--ui-border-accented);
  border-radius: 624.9375rem;
  background: var(--ui-bg);
  color: var(--ui-text);
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.25rem;
  white-space: nowrap;
  cursor: pointer;
  list-style: none;

  &::-webkit-details-marker { display: none; }

  .iconify { width: 1.125rem; height: 1.125rem; }
}

.formats__list {
  position: absolute;
  top: calc(100% + 0.5rem);
  left: 0;
  z-index: 20;
  width: 21.25rem;
  max-width: calc(100vw - 2rem);
  padding: 0.375rem;
  border: 1px solid var(--ui-border-accented);
  border-radius: 0.75rem;
  background: var(--ui-bg);

  a {
    display: flex;
    gap: 0.625rem;
    align-items: center;
    min-height: 3.25rem;
    padding: 0.375rem 0.625rem;
    border-radius: 0.5rem;
    color: var(--ui-text-highlighted);
    line-height: 1.5;
    text-align: left;
    text-decoration: none;

    &:hover { background: var(--ui-bg-elevated); }
  }

  .iconify { flex: none; width: 1.125rem; height: 1.125rem; }

  small {
    display: block;
    color: var(--ui-text-muted);
    font-size: 0.75rem;
  }
}

.formats__name {
  font-size: 0.875rem;
  font-weight: 600;
}
</style>
