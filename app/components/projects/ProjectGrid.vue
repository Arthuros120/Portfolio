<script setup lang="ts">
import type { Project } from '~/types/content'

// The projects grid (Spec 05): the first projects as cards, the first one wider; "Voir tous les projets" shows the
// others (Arthur, 2026-12-21: fewer elements in the first page, EcoIndex B, decision 63). A card opens its project's
// details (`?project=<id>`); a restricted project keeps the same pattern, with its lock. Without JavaScript the others
// are listed in a noscript element, which costs the page one element when scripts run.
const props = defineProps<{ projects: Project[] }>()

const { t } = useI18n()
const route = useRoute()
const detailsOf = useDetailLink('project')
const lang = useLang()
const labels = useSkillLabels()

/** How many projects show before "Voir tous les projets": the grid's first row, the wide card and the one beside it. */
const FIRST = 2
const expanded = ref(false)
/** Whether the hidden projects came by the button: a link to one of them shows them all without the movement. */
const unfolded = ref(false)
const shown = computed(() => (expanded.value ? props.projects : props.projects.slice(0, FIRST)))
const others = computed(() => props.projects.slice(FIRST))
const cards = useTemplateRef<HTMLElement>('cards')

// A link to a project of the hidden ones shows them all, so its card is there when its details close.
watch(() => route.query.project, (id) => {
  if (others.value.some(project => project.id === id)) expanded.value = true
}, { immediate: import.meta.client })

/** How long the grid's area takes to open, in milliseconds. */
const OPENING = 450

/**
 * Shows every project and moves the focus to the first one that was hidden, where the reading goes on. The area opens
 * from the height it had, button included, so the sections below slide instead of jumping (Spec 05, decision 99): the
 * one animation of a height on the site, short enough for its shifts not to count (CLS, Spec 18). The browser's scroll
 * anchoring waits meanwhile: a recent Safari sometimes follows an element the opening moves, and the page jumps by the
 * button's height.
 */
async function showAll() {
  const grid = cards.value
  const section = grid?.parentElement
  if (!grid || !section) return
  const moves = !motionReduced()
  const folded = moves ? section.offsetHeight : 0
  const page = document.documentElement.style
  if (moves) page.overflowAnchor = 'none'
  unfolded.value = moves
  expanded.value = true
  await nextTick()
  grid.querySelectorAll<HTMLElement>('.project-card__open')[FIRST]?.focus({ preventScroll: true })
  if (!moves) return
  const height = grid.offsetHeight
  const start = height - (section.offsetHeight - folded)
  const opening = grid.animate(
    [{ height: `${start}px`, overflow: 'clip' }, { height: `${height}px`, overflow: 'clip' }],
    { duration: OPENING, easing: 'cubic-bezier(.2, .8, .2, 1)' },
  )
  // Also when the page is left halfway, which cancels the animation.
  for (const end of ['finish', 'cancel']) opening.addEventListener(end, () => page.removeProperty('overflow-anchor'))
}

/**
 * The hidden projects as plain HTML for the noscript list: titles and summaries, escaped.
 * @returns The markup.
 */
function othersMarkup(): string {
  return `<ul class="project-grid__others">${others.value.map(project => `<li><h3>${escapeHtml(project.title[lang.value])}</h3><p>${escapeHtml(project.summary[lang.value])}</p></li>`).join('')}</ul>`
}

/**
 * The capture a card shows: the project's first visual, an image or a video's poster. A restricted project keeps its
 * drawing (no internal screenshot, Spec 05), as does a project without media (issue 173).
 * A 1x screen gets the thumbnail, a 2x screen the full file (decision 83).
 * @param project The project.
 * @returns The thumbnail's URL and the `srcset`, or undefined for the drawing.
 */
function captureOf(project: Project): { thumbnail: string, srcset: string } | undefined {
  if (project.restricted) return undefined
  const first = project.media[0]
  if (!first) return undefined
  const full = 'image' in first ? first.image : first.poster
  const thumbnail = thumbnailOf(full)
  return { thumbnail, srcset: `${thumbnail} 1x, ${full} 2x` }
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
      ref="cards"
      class="project-grid__cards"
      aria-labelledby="projects-title"
    >
      <li
        v-for="(project, index) in shown"
        :key="project.id"
        class="project-card"
        :class="{ 'project-card--wide': index === 0, 'project-card--new': unfolded && index >= FIRST }"
        :style="unfolded && index >= FIRST ? { '--rank': index - FIRST } : undefined"
      >
        <div class="project-card__thumb">
          <!-- Nuxt Content stores the YAML as written: the schema's defaults are not applied to nested fields. -->
          <img
            v-if="captureOf(project)"
            class="project-card__capture"
            :src="captureOf(project)?.thumbnail"
            :srcset="captureOf(project)?.srcset"
            alt=""
            width="1600"
            height="1000"
            loading="lazy"
            decoding="async"
          >
          <ProjectArt
            v-else
            :name="project.cover ?? 'waiting'"
          />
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
        <div
          class="project-card__body"
          :data-cue="t('projectGrid.open')"
        >
          <p
            v-if="project.kind || project.frame || project.restricted"
            class="project-card__kind"
          >
            <template v-if="project.kind">
              {{ project.kind[lang] }}
            </template>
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
        </div>
      </li>
    </ul>
    <template v-if="others.length && !expanded">
      <UButton
        class="project-grid__more"
        color="neutral"
        variant="outline"
        trailing-icon="i-lucide-chevron-down"
        :ui="{ trailingIcon: 'size-4' }"
        aria-expanded="false"
        @click="showAll"
      >
        {{ t('projectGrid.more', { count: props.projects.length }) }}
      </UButton>
      <!-- Built from the content at render, escaped above; the browser keeps it as text when scripts run. -->
      <!-- eslint-disable-next-line vue/no-v-html -->
      <noscript v-html="othersMarkup()" />
    </template>
  </div>
</template>

<style lang="scss" scoped src="./ProjectGrid.scss"></style>
