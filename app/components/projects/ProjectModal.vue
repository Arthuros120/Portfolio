<script setup lang="ts">
import type { Collections } from '@nuxt/content'
import type { Step } from '#shared/content/path'

type Project = Collections['projects']['projects'][number]

// The details of one project (Spec 05, mockup v9 board EtatProjet): its rich description beside a bento of its
// media, opened by `?project=<id>`. A tile opens the lightbox, `&image=<n>` counted from 1. An unknown project opens
// nothing.
const props = defineProps<{ projects: Project[], path: Step[] }>()

const { locale, t } = useI18n()
const route = useRoute()
const { id, close } = useDetailModal('project')
const lang = computed(() => locale.value as 'fr' | 'en')
const { data: skills } = useContentData('skills')
const labels = computed(() => new Map((skills.value?.skills ?? []).map(skill => [skill.id, skill.label])))
// The last project shown stays while the modal closes, so its content does not vanish during the closing animation.
const shown = shallowRef<Project | null>(null)
watchEffect(() => {
  if (!id.value) return
  const project = props.projects.find(candidate => candidate.id === id.value)
  // A stale link drops its query rather than open an empty window.
  if (project) shown.value = project
  else close()
})

/** The step the project belongs to, by its short name (“Enedis”). */
const step = computed(() => {
  const found = props.path.find(candidate => candidate.id === shown.value?.step && !candidate.hidden)
  return found ? { id: found.id, name: found.short?.[lang.value] ?? found.title[lang.value] } : null
})

/**
 * The bento size of a tile (mockup `.pj-bn`): the first one large, then a tall one and two small ones, in turn.
 * @param index The tile's position, from 0.
 * @returns Its class.
 */
function tileOf(index: number): string {
  if (index === 0) return 'project-details__tile--large'
  return index % 3 === 1 ? 'project-details__tile--tall' : ''
}

/**
 * The URL of a media item in the lightbox, above this project (Spec 02).
 * @param index The item's position, from 0.
 * @returns The route.
 */
function lightboxOf(index: number) {
  return { query: { ...route.query, image: String(index + 1) }, hash: route.hash }
}
</script>

<template>
  <DetailModal
    name="project"
    wide
    :title="shown?.title[lang] ?? ''"
    :kicker="shown?.kind?.[lang]"
  >
    <div
      v-if="shown"
      class="project-details"
    >
      <div class="project-details__text">
        <p
          v-if="shown.restricted"
          class="project-details__lock"
        >
          <UIcon
            name="i-lucide-lock"
            aria-hidden="true"
          />
          {{ t('projectGrid.restricted') }}
        </p>
        <p class="project-details__summary">
          {{ shown.summary[lang] }}
        </p>
        <!-- HTML made at build from the content's Markdown, with raw HTML escaped (nuxt.config.ts). -->
        <!-- eslint-disable vue/no-v-html -->
        <div
          class="project-details__description"
          v-html="shown.description[lang]"
        />
        <!-- eslint-enable vue/no-v-html -->
        <ul
          v-if="shown.stack.length"
          class="project-details__tags"
          :aria-label="t('projectGrid.stack')"
        >
          <li
            v-for="skill in shown.stack"
            :key="skill"
          >
            {{ labels.get(skill) ?? skill }}
          </li>
        </ul>
        <p
          v-if="step"
          class="project-details__step"
        >
          <NuxtLink
            :to="{ query: { step: step.id }, hash: route.hash }"
            :prefetch="false"
          >
            {{ t('projectModal.step', { name: step.name }) }}
          </NuxtLink>
        </p>
      </div>
      <div>
        <ul
          v-if="shown.media.length"
          class="project-details__bento"
          :class="{ 'project-details__bento--single': shown.media.length === 1 }"
          :aria-label="t('projectModal.media')"
        >
          <li
            v-for="(item, index) in shown.media"
            :key="index"
            class="project-details__tile"
            :class="tileOf(index)"
          >
            <NuxtLink
              class="project-details__open"
              :to="lightboxOf(index)"
              :prefetch="false"
              aria-haspopup="dialog"
              :aria-label="t('video' in item ? 'projectModal.openVideo' : 'projectModal.openImage', { alt: item.alt[lang] })"
            >
              <img
                :src="'video' in item ? item.poster : item.image"
                alt=""
                loading="lazy"
                decoding="async"
              >
              <span
                v-if="'video' in item"
                class="project-details__play"
                aria-hidden="true"
              >
                <UIcon name="i-lucide-play" />
              </span>
            </NuxtLink>
          </li>
        </ul>
        <!-- No media yet: the card's drawing, never a broken image (Spec 05). -->
        <div
          v-else
          class="project-details__waiting"
        >
          <ProjectArt :name="shown.cover ?? 'waiting'" />
        </div>
        <p
          v-if="shown.restricted"
          class="project-details__note"
        >
          <UIcon
            name="i-lucide-info"
            aria-hidden="true"
          />
          {{ t('projectModal.restrictedNote') }}
        </p>
      </div>
      <!-- Inside the project's window: a nested dialog, so its layer opens above it and Esc closes it first. -->
      <ProjectLightbox
        :media="shown.media"
        :title="shown.title[lang]"
      />
    </div>
  </DetailModal>
</template>

<style lang="scss" scoped>
// Mockup v9 `.pj-db`: the text beside the bento from 48rem, the summary larger, the description's headings and lists
// in the site's voice.
.project-details {
  display: grid;
  gap: 1.5rem;

  @media (min-width: 48rem) {
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    align-items: start;
  }
}

.project-details__lock {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  margin: 0 0 0.6rem;
  font-size: 0.8125rem;
}

.project-details__summary {
  margin: 0;
  color: var(--ui-text-highlighted);
  font-size: 1.0625rem;
  line-height: 1.6;
}

.project-details__description {
  :deep(h2),
  :deep(h3),
  :deep(h4) {
    margin: 1.4rem 0 0;
    color: var(--ui-text-highlighted);
    font-family: var(--font-sans);
    font-size: 1.0625rem;
    font-weight: 600;
    line-height: 1.3;
  }

  :deep(p) {
    margin: 0.7rem 0 0;
    font-size: 0.9375rem;
    line-height: 1.6;
  }

  :deep(ul),
  :deep(ol) {
    margin: 0.6rem 0 0;
    padding: 0 0 0 1.15rem;
    font-size: 0.9375rem;
    line-height: 1.55;
  }

  :deep(ul) {
    list-style: disc;
  }

  :deep(ol) {
    list-style: decimal;
  }

  :deep(li) {
    margin: 0.25rem 0;
    padding-left: 0.15rem;
  }

  :deep(li::marker) {
    color: var(--ui-primary);
  }

  :deep(strong) {
    color: var(--ui-text-highlighted);
  }

  :deep(a) {
    color: var(--ui-primary);
    text-decoration: underline;
    text-underline-offset: 0.18em;
  }
}

.project-details__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin: 0.9rem 0 0;
  padding: 0;
  list-style: none;

  li {
    padding: 0.25rem 0.5rem;
    border-radius: 0.375rem;
    background: var(--ui-bg-elevated);
    box-shadow: inset 0 0 0 1px var(--ui-border-accented);
    color: var(--ui-text-highlighted);
    font-size: 0.75rem;
    font-weight: 500;
    line-height: 1rem;
  }
}

.project-details__step {
  margin: 1rem 0 0;

  a {
    color: var(--ui-primary);
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 0.18em;
  }
}

.project-details__bento {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-auto-rows: 4.25rem;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;

  @media (min-width: 48rem) {
    grid-auto-rows: 5.25rem;
  }
}

.project-details__tile {
  min-width: 0;
  grid-column: span 2;

  &--large {
    grid-column: span 4;
    grid-row: span 2;

    .project-details__bento--single & {
      grid-row: span 3;
    }
  }

  &--tall {
    grid-row: span 2;
  }
}

.project-details__open {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border: 1px solid var(--ui-border);
  border-radius: 0.5rem;
  background: var(--site-tint);
  cursor: zoom-in;
  transition: border-color 0.2s ease;

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s ease;
  }

  &:hover,
  &:focus-visible {
    border-color: var(--ui-primary);
    outline: none;

    img {
      transform: scale(1.05);
    }
  }

  &:focus-visible {
    box-shadow: 0 0 0 2px var(--ui-primary);
  }
}

.project-details__play {
  position: absolute;
  top: 50%;
  left: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3.25rem;
  height: 3.25rem;
  margin: -1.625rem;
  border-radius: 50%;
  background: var(--site-accent);
  color: var(--ui-color-neutral-900);
  font-size: 1.6rem;
}

.project-details__waiting {
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border: 1px solid var(--ui-border);
  border-radius: 0.5rem;

  :deep(.project-art) {
    display: block;
    width: 100%;
    height: 100%;
  }
}

.project-details__note {
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  margin: 0.75rem 0 0;
  color: var(--ui-text-muted);
  font-size: 0.8125rem;
  line-height: 1.45;
}
</style>
