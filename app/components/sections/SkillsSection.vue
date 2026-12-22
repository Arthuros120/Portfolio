<script setup lang="ts">
import type { Collections } from '@nuxt/content'

type Skill = Collections['skills']['skills'][number]

// The tools section (Spec 07, mockup v8): one compartment per group, in columns, each tool a tile with its mark in
// the site's colour. The first tools of each group show at once, "Voir tous les outils" adds the others (Arthur,
// 2026-12-21: EcoIndex B, decision 68), their marks behind a skeleton while they load. Hover or focus shows its sentence; a click pins a panel that adds since when and the projects
// that use it. On a phone the sentence stays under the name.
const props = defineProps<{ skills: Skill[], projects: Collections['projects']['projects'] }>()

const { locale, t } = useI18n()
const route = useRoute()
const linkHash = useLinkHash()
const lang = computed(() => locale.value as 'fr' | 'en')

/** How many tools of each group show before "Voir tous les outils": a fourth would leave the EcoIndex no margin above C. */
const FIRST = 3
/** The tip's and the panel's opening, as the mockup's `.sk-tip` slides up (issue 180); the closing stays Nuxt UI's. */
const TIP_IN = 'site-motion data-[state=delayed-open]:animate-[site-tip-in_150ms_ease] data-[state=instant-open]:animate-[site-tip-in_150ms_ease] data-[state=open]:animate-[site-tip-in_150ms_ease]'
const allGroups = computed(() => {
  const byCategory = new Map<string, Skill[]>()
  for (const skill of props.skills) byCategory.set(skill.category, [...(byCategory.get(skill.category) ?? []), skill])
  return [...byCategory].map(([category, skills]) => ({ category, skills }))
})
const first = computed(() => allGroups.value.flatMap(group => group.skills.slice(0, FIRST)))
const others = computed(() => allGroups.value.flatMap(group => group.skills.slice(FIRST)))
const expanded = ref(false)
const loading = ref(false)
const section = useTemplateRef<HTMLElement>('section')

// The marks travel in the page's payload, not in its JavaScript: the client build drops this import (Spec 18 budget).
// Only the marks of the tools shown at once travel; the others come with their chunk when they are asked for.
const marks = useState<Record<string, string>>('skill-marks', () => (import.meta.server
  ? Object.fromEntries(first.value.flatMap(skill => SKILL_MARKS[skill.icon] ? [[skill.icon, SKILL_MARKS[skill.icon]!]] : []))
  : {}))
const titles = computed(() => new Map(props.projects.map(project => [project.id, project.title[lang.value]])))
// Groups in the order of their first tool in skills.yaml.
const groups = computed(() => allGroups.value.map(group => expanded.value ? group : { ...group, skills: group.skills.slice(0, FIRST) }))

/**
 * Shows every tool, moves the focus to the first one that was hidden, then loads the marks still missing. Without
 * them (network failure) the tiles fall back to their initials.
 */
async function showAll() {
  loading.value = true
  expanded.value = true
  await nextTick()
  const next = others.value[0]
  if (next) section.value?.querySelector<HTMLElement>(`[aria-describedby="skill-${next.id}"]`)?.focus()
  try {
    marks.value = (await import('~/utils/skillMarks')).SKILL_MARKS
  }
  catch {
    // Nothing to do: a tile without its mark shows its initials.
  }
  loading.value = false
}

/**
 * The hidden tools as plain HTML for the noscript list: names and sentences, escaped.
 * @returns The markup.
 */
function othersMarkup(): string {
  return `<ul class="skills__others">${others.value.map(skill => `<li><b>${escapeHtml(skill.label)}</b> ${escapeHtml(skill.blurb[lang.value])}</li>`).join('')}</ul>`
}

/**
 * Since when Arthur uses a tool, the month by its name; a marker still to fill is shown as it is.
 * @param since `YYYY-MM`, `YYYY` or a content marker.
 * @returns The text, or nothing when the field is empty.
 */
function sinceOf(since: string | undefined): string {
  if (!since) return ''
  const match = /^(\d{4})(?:-(\d{2}))?$/.exec(since)
  if (!match) return since
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2] ?? 1) - 1))
  const options: Intl.DateTimeFormatOptions = match[2] ? { month: 'long', year: 'numeric', timeZone: 'UTC' } : { year: 'numeric', timeZone: 'UTC' }
  return t('skillSection.since', { date: new Intl.DateTimeFormat(lang.value, options).format(date) })
}

/** A tile and its tool. */
type Shown = { skill: Skill, element: HTMLElement }
const hinted = shallowRef<Shown | null>(null)
const pinned = shallowRef<Shown | null>(null)
let closed: { skill: Skill, at: number } | null = null

/**
 * Shows a tool's sentence above its tile, on mouse hover or keyboard focus.
 * @param skill The tool.
 * @param event The event on its tile.
 */
function hint(skill: Skill, event: Event) {
  hinted.value = { skill, element: event.currentTarget as HTMLElement }
}

/**
 * Pins a tool's panel on a click, Enter or a tap; a second one on the same tile closes it.
 * @param skill The tool.
 * @param event The click on its tile.
 */
function pin(skill: Skill, event: Event) {
  // The panel closes on the pointer down outside it, before this click: the click on its own tile only closes it.
  if (pinned.value?.skill === skill || (closed?.skill === skill && performance.now() - closed.at < 500)) {
    unpin()
    return
  }
  hinted.value = null
  pinned.value = { skill, element: event.currentTarget as HTMLElement }
}

/** Closes the panel (Esc, a click outside or the tile again) and gives the focus back to its tile. */
function unpin() {
  const element = pinned.value?.element
  if (pinned.value) closed = { skill: pinned.value.skill, at: performance.now() }
  pinned.value = null
  element?.focus({ preventScroll: true })
}

/**
 * The URL of a project's details, above this page (Spec 02).
 * @param id The project.
 * @returns The route.
 */
function projectOf(id: string) {
  return { query: { ...route.query, project: id }, hash: linkHash.value }
}
</script>

<template>
  <div
    ref="section"
    class="skills"
  >
    <SectionWave :step="2" />
    <h2
      id="skills-title"
      class="skills__title"
    >
      {{ t('skillSection.title') }}
    </h2>
    <p class="skills__lead">
      {{ t('skillSection.lead') }}
    </p>
    <div class="skills__groups">
      <section
        v-for="group in groups"
        :key="group.category"
        class="skills__group"
        :aria-labelledby="`skills-${group.category}`"
      >
        <h3
          :id="`skills-${group.category}`"
          class="skills__group-title"
        >
          {{ t(`skillSection.groups.${group.category}`) }}
        </h3>
        <ul class="skills__tiles">
          <li
            v-for="skill in group.skills"
            :key="skill.id"
            class="skill"
          >
            <button
              type="button"
              class="skill__tile"
              :class="{ 'skill__tile--pinned': pinned?.skill === skill }"
              :aria-expanded="pinned?.skill === skill"
              aria-haspopup="dialog"
              :aria-describedby="`skill-${skill.id}`"
              @pointerover="(event: PointerEvent) => event.pointerType === 'mouse' && hint(skill, event)"
              @pointerleave="hinted = null"
              @focusin="(event: FocusEvent) => hint(skill, event)"
              @focusout="hinted = null"
              @click="(event: MouseEvent) => pin(skill, event)"
            >
              <!-- Build-time SVG from the bundled icon sets (app/utils/skillMarks.ts), never user content. The mark and
                   the name sit straight in the button, without wrappers: each element counts in the EcoIndex (issue 146). -->
              <!-- eslint-disable vue/no-v-html -->
              <svg
                v-if="marks[skill.icon]"
                class="skill__mark"
                viewBox="0 0 24 24"
                aria-hidden="true"
                v-html="marks[skill.icon]"
              />
              <!-- eslint-enable vue/no-v-html -->
              <USkeleton
                v-else-if="loading"
                class="skill__mark"
                aria-hidden="true"
              />
              <span
                v-else
                class="skill__mark"
                aria-hidden="true"
              >{{ skill.label.slice(0, 2) }}</span>
              {{ skill.label }}
              <span
                v-if="skill.status === 'learning'"
                class="skill__learning"
              >{{ t('skillSection.learning') }}</span>
            </button>
            <!-- On a phone the sentence is read under the name, no hover there (Spec 07); it describes the tile for
                 screen readers everywhere. -->
            <p
              :id="`skill-${skill.id}`"
              class="skill__blurb"
            >
              {{ skill.blurb[lang] }}
            </p>
          </li>
        </ul>
      </section>
    </div>
    <template v-if="others.length && !expanded">
      <UButton
        class="skills__more"
        color="neutral"
        variant="outline"
        :label="t('skillSection.more', { count: props.skills.length })"
        @click="showAll"
      />
      <!-- Built from the content at render, escaped above; the browser keeps it as text when scripts run. -->
      <!-- eslint-disable-next-line vue/no-v-html -->
      <noscript v-html="othersMarkup()" />
    </template>
    <!-- One tooltip and one panel for all the tiles, placed on the tile at hand: a pair per tile cost the first load
         a long hydration task (Spec 18). -->
    <UTooltip
      :open="hinted !== null && pinned === null"
      :reference="hinted?.element"
      :text="hinted?.skill.blurb[lang]"
      :content="{ side: 'top', sideOffset: 8 }"
      :ui="{ content: TIP_IN }"
      aria-hidden="true"
    />
    <UPopover
      :open="pinned !== null"
      :reference="pinned?.element"
      :content="{ side: 'top', sideOffset: 8 }"
      :ui="{ content: TIP_IN }"
      @update:open="value => value || unpin()"
    >
      <template #content>
        <div
          v-if="pinned"
          class="skill__panel"
        >
          <p class="skill__panel-blurb">
            {{ pinned.skill.blurb[lang] }}
          </p>
          <p
            v-if="sinceOf(pinned.skill.since)"
            class="skill__panel-row"
          >
            <b>{{ t('skillSection.duration') }}</b>{{ sinceOf(pinned.skill.since) }}
          </p>
          <p
            v-if="pinned.skill.projects?.length"
            class="skill__panel-row"
          >
            <b>{{ t('skillSection.projects') }}</b>
            <span>
              <template
                v-for="(id, index) in pinned.skill.projects"
                :key="id"
              >
                {{ index ? ', ' : '' }}<NuxtLink
                  :to="projectOf(id)"
                  :prefetch="false"
                >{{ titles.get(id) ?? id }}</NuxtLink>
              </template>
            </span>
          </p>
        </div>
      </template>
    </UPopover>
  </div>
</template>

<style lang="scss" scoped src="./SkillsSection.scss"></style>
