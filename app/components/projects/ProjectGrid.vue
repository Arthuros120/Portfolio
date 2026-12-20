<script setup lang="ts">
import type { Collections } from '@nuxt/content'

type Project = Collections['projects']['projects'][number]

// The projects grid (Spec 05): every project as a card, the first one wider, readable without JavaScript. A card
// opens its project's details (`?project=<id>`); a restricted project keeps the same pattern, with its lock.
const props = defineProps<{ projects: Project[] }>()

const { locale, t } = useI18n()
const route = useRoute()
const linkHash = useLinkHash()
const lang = computed(() => locale.value as 'fr' | 'en')
const { data: skills } = useContentData('skills')
const labels = computed(() => new Map((skills.value?.skills ?? []).map(skill => [skill.id, skill.label])))

/**
 * The URL of a project's details: this page with `?project=<id>`, as useDetailModal reads it (Spec 02).
 * @param id The project.
 * @returns The route.
 */
function detailsOf(id: string) {
  return { query: { ...route.query, project: id }, hash: linkHash.value }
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
          </span>
        </div>
      </li>
    </ul>
  </div>
</template>

<style lang="scss" scoped src="./ProjectGrid.scss"></style>
