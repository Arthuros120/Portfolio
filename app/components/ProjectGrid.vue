<script setup lang="ts">
import type { Collections } from '@nuxt/content'

type Project = Collections['projects']['projects'][number]

// The projects grid (Spec 05): every project as a card, the first one wider, readable without JavaScript. A card
// opens its project's details (`?project=<id>`); a restricted project keeps the same pattern, with its lock.
const props = defineProps<{ projects: Project[] }>()

const { locale, t } = useI18n()
const route = useRoute()
const lang = computed(() => locale.value as 'fr' | 'en')
const { data: skills } = useContentData('skills')
const labels = computed(() => new Map((skills.value?.skills ?? []).map(skill => [skill.id, skill.label])))

/**
 * The URL of a project's details: this page with `?project=<id>`, as useDetailModal reads it (Spec 02).
 * @param id The project.
 * @returns The route.
 */
function detailsOf(id: string) {
  return { query: { ...route.query, project: id }, hash: route.hash }
}

/**
 * Whether a project shows a video, marked on its card (Spec 05).
 * @param project The project.
 * @returns True when one of its media is a video.
 */
function hasVideo(project: Project): boolean {
  return project.media.some(item => 'video' in item)
}
</script>

<template>
  <div class="project-grid">
    <SectionWave :step="1" />
    <h2
      id="projects-title"
      class="project-grid__title"
    >
      {{ t('projectGrid.title') }}
    </h2>
    <p class="project-grid__lead">
      {{ t('projectGrid.lead') }}
    </p>
    <ul
      class="project-grid__cards"
      aria-labelledby="projects-title"
    >
      <li
        v-for="(project, index) in props.projects"
        :key="project.id"
        class="project-card"
        :class="{ 'project-card--wide': index === 0 }"
      >
        <div class="project-card__thumb">
          <!-- Nuxt Content stores the YAML as written: the schema's defaults are not applied to nested fields. -->
          <ProjectArt :name="project.cover ?? 'waiting'" />
          <span
            v-if="hasVideo(project)"
            class="project-card__video"
          >
            <UIcon
              name="i-lucide-play"
              aria-hidden="true"
            />
            {{ t('projectGrid.video') }}
          </span>
        </div>
        <div class="project-card__body">
          <p
            v-if="project.kind || project.frame || project.restricted"
            class="project-card__kind"
          >
            <span v-if="project.kind">{{ project.kind[lang] }}</span>
            <span
              v-if="project.restricted"
              class="project-card__lock"
            >
              <UIcon
                name="i-lucide-lock"
                aria-hidden="true"
              />
              {{ t('projectGrid.restricted') }}
            </span>
            <span v-else-if="project.frame">{{ project.frame[lang] }}</span>
          </p>
          <h3 class="project-card__title">
            <!-- One focus stop per card; its ::after spreads the click over the whole card, like the step cards. -->
            <NuxtLink
              class="project-card__open"
              :to="detailsOf(project.id)"
              :prefetch="false"
              aria-haspopup="dialog"
            >
              {{ project.title[lang] }}
            </NuxtLink>
          </h3>
          <p class="project-card__summary">
            {{ project.summary[lang] }}
          </p>
          <ul
            v-if="project.stack.length"
            class="project-card__tags"
            :aria-label="t('projectGrid.stack')"
          >
            <li
              v-for="id in project.stack"
              :key="id"
              class="project-card__tag"
            >
              {{ labels.get(id) ?? id }}
            </li>
          </ul>
          <span
            class="project-card__cue"
            aria-hidden="true"
          >
            {{ t('projectGrid.open') }}
            <UIcon
              name="i-lucide-arrow-right"
              class="project-card__arrow"
            />
          </span>
        </div>
      </li>
    </ul>
  </div>
</template>

<style lang="scss" scoped>
// Mockup v10 `.pj-g`, `.pj-c`: one column, two from 40rem with the first card across, three from 64rem with the
// first card's drawing beside its text.
$radius: 0.5rem;

.project-grid {
  width: min(100%, 80rem);
  margin-inline: auto;
  padding: 1.75rem 1rem 3rem;
}

.project-grid__title {
  margin: 0 0 0.75rem;
  color: var(--ui-text-highlighted);
  font-size: clamp(2.25rem, 4.6vw, 3.5rem);
  line-height: 1.04;
  text-wrap: balance;
}

.project-grid__lead {
  max-width: 38rem;
  margin: -0.35rem 0 1.5rem;
  font-size: 1.125rem;
  line-height: 1.5;
  text-wrap: pretty;
}

.project-grid__cards {
  display: grid;
  gap: 0.9rem;
  margin: 0;
  padding: 0;
  list-style: none;

  @media (min-width: 40rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (min-width: 64rem) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.project-card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--ui-border);
  border-radius: $radius;
  background: var(--ui-bg);
  box-shadow: 0 10px 20px -18px var(--site-shadow);
  transition: border-color 0.2s ease;

  &--wide {
    @media (min-width: 40rem) {
      grid-column: span 2;
    }

    @media (min-width: 64rem) {
      flex-direction: row;
    }
  }
}

.project-card__thumb {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-bottom: 1px solid var(--ui-border);
  background: var(--site-tint);

  :deep(.project-art) {
    display: block;
    width: 100%;
    height: 100%;
    transition: transform 0.35s ease;
  }

  .project-card--wide & {
    @media (min-width: 64rem) {
      flex: 0 0 54%;
      aspect-ratio: auto;
      border-right: 1px solid var(--ui-border);
      border-bottom: 0;
    }
  }
}

// The video mark is in the accent, the light of the scene (mockup v5).
.project-card__video {
  position: absolute;
  bottom: 0.6rem;
  left: 0.6rem;
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  padding: 0.2rem 0.6rem 0.2rem 0.35rem;
  border-radius: 9999px;
  background: var(--site-accent);
  color: var(--ui-color-neutral-900);
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1rem;
}

.project-card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 1rem 1rem 0.5rem;

  .project-card--wide & {
    @media (min-width: 64rem) {
      padding: 1.25rem 1.25rem 0.5rem;
    }
  }
}

.project-card__kind {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.15rem 0.7rem;
  margin: 0 0 0.4rem;
  color: var(--ui-text-highlighted);
  font-size: 0.8125rem;
  line-height: 1.35;
}

.project-card__lock {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  color: var(--ui-text);
}

.project-card__title {
  margin: 0 0 0.35rem;
  color: var(--ui-text-highlighted);
  font-size: 1.5rem;
  line-height: 1.1;

  .project-card--wide & {
    @media (min-width: 64rem) {
      font-size: 2rem;
    }
  }
}

.project-card__open {
  color: inherit;
  text-decoration: none;

  // The whole card takes the click.
  &::after {
    position: absolute;
    inset: 0;
    border-radius: $radius;
    content: "";
  }

  &:focus-visible {
    outline: none;

    &::after {
      outline: 2px solid var(--ui-primary);
      outline-offset: -2px;
    }
  }
}

.project-card__summary {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.5;

  .project-card--wide & {
    font-size: 1rem;
  }
}

.project-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin: 0.65rem 0 0;
  padding: 0;
  list-style: none;
}

.project-card__tag {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  background: var(--ui-bg-elevated);
  box-shadow: inset 0 0 0 1px var(--ui-border-accented);
  color: var(--ui-text-highlighted);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1rem;
  white-space: nowrap;
}

// "Open the project" is only a cue: the card itself opens the details.
.project-card__cue {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  min-height: 2.75rem;
  margin: auto 0 0;
  padding-top: 0.35rem;
  color: var(--ui-primary);
  font-size: 0.875rem;
  font-weight: 600;
}

.project-card__arrow {
  width: 1rem;
  height: 1rem;
  transition: transform 0.2s ease;
}

@media (hover: hover) and (pointer: fine) {
  .project-card:hover,
  .project-card:has(:focus-visible) {
    border-color: var(--ui-primary);

    .project-card__thumb :deep(.project-art) {
      transform: scale(1.03);
    }

    .project-card__cue {
      text-decoration: underline;
      text-underline-offset: 0.18em;
    }

    .project-card__arrow {
      transform: translateX(0.2rem);
    }
  }
}
</style>
