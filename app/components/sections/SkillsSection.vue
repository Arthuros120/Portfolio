<script setup lang="ts">
import type { Collections } from '@nuxt/content'

type Skill = Collections['skills']['skills'][number]

// The tools section (Spec 07, mockup v8): one compartment per group, in columns, each tool a tile with its mark in
// the site's colour. Hover or focus shows its sentence; a click pins a panel that adds since when and the projects
// that use it. On a phone the sentence stays under the name.
const props = defineProps<{ skills: Skill[], projects: Collections['projects']['projects'] }>()

const { locale, t } = useI18n()
const route = useRoute()
const linkHash = useLinkHash()
const lang = computed(() => locale.value as 'fr' | 'en')
// The marks travel in the page's payload, not in its JavaScript: the client build drops this import (Spec 18 budget).
const marks = useState<Record<string, string>>('skill-marks', () => (import.meta.server ? SKILL_MARKS : {}))
const titles = computed(() => new Map(props.projects.map(project => [project.id, project.title[lang.value]])))
// Groups in the order of their first tool in skills.yaml.
const groups = computed(() => {
  const byCategory = new Map<string, Skill[]>()
  for (const skill of props.skills) byCategory.set(skill.category, [...(byCategory.get(skill.category) ?? []), skill])
  return [...byCategory].map(([category, skills]) => ({ category, skills }))
})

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
  <div class="skills">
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
              <span
                class="skill__mark"
                aria-hidden="true"
              >
                <!-- Build-time SVG from the bundled icon sets (app/utils/skillMarks.ts), never user content. -->
                <!-- eslint-disable vue/no-v-html -->
                <svg
                  v-if="marks[skill.icon]"
                  viewBox="0 0 24 24"
                  v-html="marks[skill.icon]"
                />
                <!-- eslint-enable vue/no-v-html -->
                <template v-else>{{ skill.label.slice(0, 2) }}</template>
              </span>
              <span class="skill__name">{{ skill.label }}</span>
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
    <!-- One tooltip and one panel for all the tiles, placed on the tile at hand: a pair per tile cost the first load
         a long hydration task (Spec 18). -->
    <UTooltip
      :open="hinted !== null && pinned === null"
      :reference="hinted?.element"
      :text="hinted?.skill.blurb[lang]"
      :content="{ side: 'top', sideOffset: 8 }"
      aria-hidden="true"
    />
    <UPopover
      :open="pinned !== null"
      :reference="pinned?.element"
      :content="{ side: 'top', sideOffset: 8 }"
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

<style lang="scss" scoped>
// Mockup v8 `.sk-gs`, `.sk-g`, `.sk`: compartments in one, two then three columns; a last group alone on its row
// takes the full width. On a phone the tiles become rows with their sentence below.
.skills {
  width: min(100%, 80rem);
  margin-inline: auto;
  padding: 1.75rem 1rem 3rem;
}

.skills__title {
  margin: 0 0 0.75rem;
  color: var(--ui-text-highlighted);
  font-size: clamp(2.25rem, 4.6vw, 3.5rem);
  line-height: 1.04;
}

.skills__lead {
  max-width: 38rem;
  margin: -0.35rem 0 1.5rem;
  font-size: 1.125rem;
  line-height: 1.5;
  text-wrap: pretty;
}

.skills__groups {
  display: grid;
  gap: 0.75rem;

  @media (min-width: 40rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (min-width: 64rem) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.skills__group {
  padding: 0.8rem 0.55rem 0.55rem;
  border: 1px solid var(--ui-border);
  border-radius: 0.75rem;
  background: var(--ui-bg);
  box-shadow: 0 10px 20px -18px var(--site-shadow);

  &:last-child {
    @media (min-width: 40rem) and (max-width: 63.99rem) {
      &:nth-child(odd) {
        grid-column: 1 / -1;
      }
    }

    @media (min-width: 64rem) {
      &:nth-child(3n + 1) {
        grid-column: 1 / -1;
      }

      &:nth-child(3n + 2) {
        grid-column: span 2;
      }
    }
  }
}

.skills__group-title {
  margin: 0;
  padding: 0 0.45rem 0.45rem;
  color: var(--ui-text-highlighted);
  font-family: var(--font-sans);
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1.3;
}

.skills__tiles {
  display: grid;
  gap: 0.4rem;
  margin: 0;
  padding: 0;
  list-style: none;

  @media (min-width: 40rem) {
    grid-template-columns: repeat(auto-fill, minmax(5.25rem, 1fr));
    gap: 0.5rem;
  }
}

.skill {
  min-width: 0;
}

.skill__tile {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  width: 100%;
  min-height: 3.25rem;
  padding: 0.5rem 0.7rem 0.15rem;
  border: 1px solid var(--ui-border);
  border-bottom: 0;
  border-radius: 0.5rem 0.5rem 0 0;
  background: var(--ui-bg);
  color: var(--ui-text-highlighted);
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.2;
  text-align: start;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;

  @media (min-width: 40rem) {
    flex-direction: column;
    justify-content: center;
    gap: 0.5rem;
    height: 5.5rem;
    padding: 0.5rem 0.25rem;
    border: 1px solid transparent;
    border-radius: 0.5rem;
    background: none;
    font-size: 0.75rem;
    text-align: center;
  }

  &:hover,
  &:focus-visible,
  &--pinned {
    border-color: var(--ui-primary);
    outline: none;
    background: var(--site-tint);
  }
}

.skill__mark {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  color: var(--ui-primary);
  font-size: 0.9375rem;
  font-weight: 700;
  letter-spacing: -0.02em;

  svg {
    width: 100%;
    height: 100%;
  }
}

.skill__learning {
  padding: 0 0.35rem;
  border-radius: 9999px;
  background: var(--site-accent);
  color: var(--ui-color-neutral-900);
  font-size: 0.625rem;
  font-weight: 600;
  line-height: 1rem;

  @media (max-width: 39.99rem) {
    margin-left: auto;
  }
}

.skill__blurb {
  margin: 0;
  padding: 0 0.7rem 0.6rem 3.4rem;
  border: 1px solid var(--ui-border);
  border-top: 0;
  border-radius: 0 0 0.5rem 0.5rem;
  background: var(--ui-bg);
  font-size: 0.8125rem;
  line-height: 1.4;

  @media (min-width: 40rem) {
    display: none;
  }
}

.skill__panel {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  max-width: 16rem;
  padding: 0.6rem 0.75rem;
  font-size: 0.8125rem;
  line-height: 1.4;
}

.skill__panel-blurb {
  margin: 0;
  color: var(--ui-text-highlighted);
}

.skill__panel-row {
  display: flex;
  gap: 0.5rem;
  margin: 0;

  b {
    flex: none;
    width: 3.6rem;
    font-weight: 600;
  }

  a {
    color: var(--ui-primary);
    text-decoration: underline;
    text-underline-offset: 0.18em;
  }
}
</style>
