<script setup lang="ts">
import type { Project } from '~/types/content'
import type { Step } from '#shared/content/path'

// The details of one project (Spec 05, mockup v9 board EtatProjet): its rich description beside a bento of its
// media, opened by `?project=<id>`. A tile opens the lightbox, `&image=<n>` counted from 1. An unknown project opens
// nothing.
const props = defineProps<{ projects: Project[], path: Step[] }>()

const { t } = useI18n()
const route = useRoute()
const lang = useLang()
const labels = useSkillLabels()
const shown = useShownDetail('project', id => props.projects.find(project => project.id === id))

/** What stands above the title: the kind of project, and whether its access is restricted. */
const kicker = computed(() => [
  shown.value?.kind?.[lang.value],
  shown.value?.restricted && t('projectGrid.restricted'),
].filter(Boolean).join(', '))

/** The step the project belongs to: its short name (“Enedis”), and where and when for the head. */
const step = computed(() => {
  const found = props.path.find(candidate => candidate.id === shown.value?.step && !candidate.hidden)
  if (!found) return null
  const name = found.short?.[lang.value] ?? found.title[lang.value]
  const dates = stepDates(found, { locale: lang.value, today: t('scene.today') }).map(edge => edge.text).join(' – ')
  return { id: found.id, name, when: `${found.organization?.name ?? name}, ${dates}` }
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
    :kicker="kicker"
  >
    <template #kicker>
      <span class="project-details__kicker">
        <span v-if="shown?.kind">{{ shown.kind[lang] }}</span>
        <span
          v-if="shown?.restricted"
          class="project-details__lock"
        ><UIcon
          name="i-lucide-lock"
          aria-hidden="true"
        />{{ t('projectGrid.restricted') }}</span>
      </span>
    </template>
    <template #head>
      <p
        v-if="step"
        class="project-details__organization"
      >
        {{ step.when }}
      </p>
    </template>
    <div
      v-if="shown"
      class="project-details"
    >
      <div class="project-details__text">
        <p class="project-details__summary">
          {{ shown.summary[lang] }}
        </p>
        <!-- HTML made at build from the content's Markdown, with raw HTML escaped (modules/content-transform.ts). -->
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
                :src="thumbnailOf('video' in item ? item.poster : item.image)"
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

<style lang="scss" scoped src="./ProjectModal.scss"></style>
