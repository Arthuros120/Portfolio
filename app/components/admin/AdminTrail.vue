<script setup lang="ts" generic="Line extends TrailLine">
import type { TrailLine } from '~/utils/adminApplicationSheet'

// What happened, the newest first, with what is proposed at the top (mockup V2 `.tl`). The slot is the button of a proposal.
defineProps<{
  title: string
  icon: string
  lines: Line[]
  /** What will become of it, under the last line. */
  end: string
}>()
defineSlots<{ action: (props: { line: Line }) => unknown }>()
</script>

<template>
  <AdminPanel
    :icon="icon"
    :title="title"
  >
    <ul class="trail">
      <li
        v-for="line in lines"
        :key="line.key"
        class="trail__step"
        :class="{ 'trail__step--proposal': line.proposal }"
      >
        <b>{{ line.title }}</b>
        <small>{{ line.text }}</small>
        <span
          v-if="line.note"
          class="trail__note"
        >{{ line.note }}</span>
        <NuxtLink
          v-if="line.link"
          class="trail__link"
          :to="line.link.to"
        >{{ line.link.label }}</NuxtLink>
        <div
          v-if="line.proposal"
          class="trail__action"
        >
          <slot
            name="action"
            :line="line"
          />
        </div>
      </li>
    </ul>
    <p class="trail__end">
      {{ end }}
    </p>
  </AdminPanel>
</template>

<style lang="scss" scoped>
.trail {
  margin: 0;
  padding: 0;
  list-style: none;
}

.trail__step {
  position: relative;
  padding: 0 0 0.875rem 1.375rem;
  font-size: 0.875rem;

  // The dot of the step, then the line that leads to the next one.
  &::before {
    content: "";
    position: absolute;
    top: 0.375rem;
    left: 0.25rem;
    width: 0.5625rem;
    height: 0.5625rem;
    border-radius: 50%;
    background: var(--site-sail);
  }

  &::after {
    content: "";
    position: absolute;
    top: 1.125rem;
    bottom: 0;
    left: 0.5rem;
    width: 1px;
    background: var(--ui-border-accented);
  }

  &:last-child::after {
    display: none;
  }

  // The ring stands around a hole as large as the dot.
  &--proposal::before {
    width: 0.8125rem;
    height: 0.8125rem;
    border: 2px solid var(--site-accent);
    background: var(--ui-bg);
  }

  b {
    color: var(--ui-text-highlighted);
  }

  small {
    display: block;
    color: var(--ui-text-muted);
    font-size: 0.78125rem;
  }
}

.trail__note {
  display: block;
  overflow-wrap: anywhere;
  white-space: pre-line;
}

.admin .trail__link {
  color: var(--ui-primary);
  font-size: 0.8125rem;
  text-decoration: underline;
}

.trail__action {
  margin-top: 0.375rem;
}

.admin .trail__end {
  margin-top: 0.25rem;
  color: var(--ui-text-muted);
  font-size: 0.78125rem;
}
</style>
