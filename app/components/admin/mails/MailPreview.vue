<script setup lang="ts">
import { SITE_URL } from '#shared/seo'

// An e-mail as its reader sees it (mockup V2 board AdminMail), drawn in a frame that can run nothing and read nothing of
// the area (Spec 21): `sandbox` alone gives it an origin of its own, without scripts, forms or new windows.
const props = defineProps<{ html: string, text: string }>()
const { t } = useI18n()
const isPhone = useIsPhone()

const VIEWS = ['desktop', 'phone', 'dark', 'text'] as const
const icons = [{ icon: 'monitor' }, { icon: 'smartphone' }, { icon: 'moon' }, { icon: 'type' }]
const options = computed(() => VIEWS.map((value, index) => ({ value, label: t(`admin.mails.preview.${value}`), ...(!isPhone.value && icons[index]) })))
const view = ref<typeof VIEWS[number]>(isPhone.value ? 'phone' : 'desktop')
const isNarrow = computed(() => view.value === 'phone' || (view.value === 'dark' && isPhone.value))

/** What the frame shows: the e-mail without the ground around it, in one theme whatever the one of the device. */
const drawn = computed(() => props.html
  .replace('(prefers-color-scheme:dark)', view.value === 'dark' ? 'all' : 'not all')
  // The images of this very version of the site. Links open nothing: the frame may not open a window.
  .replaceAll(`${SITE_URL}/mail/`, '/mail/')
  .replace('</head>', '<base target="_blank"><style>body>div{padding:0!important}</style></head>'))
</script>

<template>
  <section
    class="preview"
    :aria-label="t('admin.mails.preview.title')"
  >
    <div class="preview__bar">
      <AdminSegment
        v-model="view"
        :look="isPhone ? 'tight' : undefined"
        :label="t('admin.mails.preview.view')"
        :options="options"
      />
    </div>
    <div class="preview__ground">
      <pre
        v-if="view === 'text'"
        class="preview__text"
        tabindex="0"
      >{{ text }}</pre>
      <div
        v-else-if="html"
        class="preview__window"
        :class="{ 'preview__window--narrow': isNarrow }"
      >
        <iframe
          class="preview__frame"
          sandbox=""
          :srcdoc="drawn"
          :title="t('admin.mails.preview.title')"
        />
      </div>
      <span
        v-else
        class="admin-bone preview__window"
      />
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

.preview__bar {
  display: flex;
  align-items: center;
  padding: 0.5rem 0.625rem;
  border-bottom: 1px solid var(--ui-border);
  background: var(--ui-bg);
}

.preview__ground {
  padding: 0.875rem;

  @media (width <= 43.75rem) {
    padding: 0.5rem;
  }
}

// The e-mail is 600 px wide: four fifths of it fit beside the fields. The frame cannot say how high it is, so it scrolls.
.preview__window {
  width: 30rem;
  max-width: 100%;
  height: 52.6875rem;
  margin: 0 auto;
  overflow: hidden;

  @media (width <= 43.75rem) {
    height: 85rem;
  }
}

.preview__frame {
  display: block;
  width: 37.5rem;
  height: 125%;
  border: 0;
  transform: scale(0.8);
  transform-origin: 0 0;
}

.preview__window--narrow {
  width: 24.375rem;

  .preview__frame {
    width: 100%;
    height: 100%;
    transform: none;
  }
}

.preview__text {
  margin: 0;
  padding: 1rem;
  overflow-wrap: anywhere;
  border: 1px solid var(--ui-border);
  border-radius: 0.625rem;
  background: var(--ui-bg);
  color: var(--ui-text);
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  line-height: 1.6;
  white-space: pre-wrap;
}
</style>
