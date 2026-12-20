<script setup lang="ts">
import type { StopKind } from '~/scene/types'

// The legend of the scene (Spec 04, mockup `.lg`): the five kinds of step, the line of a period and the ring of a
// parallel one. Hidden from assistive technology: every stop already says its kind and its parallels in words.
const KINDS: StopKind[] = ['education', 'student-job', 'internship', 'job', 'business']
const { t } = useI18n()
</script>

<template>
  <ul
    class="scene-legend"
    aria-hidden="true"
  >
    <li
      v-for="kind in KINDS"
      :key="kind"
    >
      <SceneGlyph
        :kind="kind"
        class="scene-legend__glyph"
      />{{ t(`kind.${kind}`) }}
    </li>
    <li>
      <svg
        class="scene-legend__line"
        viewBox="0 0 28 10"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
      ><path d="M2 5q3.6 -3.2 7.2 0t7.2 0t5 -.6" /><circle
        cx="24"
        cy="4.6"
        r="2.5"
        fill="currentColor"
        stroke="none"
      /></svg>{{ t('legend.duration') }}
    </li>
    <li><span class="scene-legend__ring" />{{ t('legend.parallel') }}</li>
  </ul>
</template>

<style lang="scss" scoped>
// A strip under the scene; from 75rem it sits in the sky, under the mini-map (see PathScene).
.scene-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.1rem;
  justify-content: center;
  box-sizing: border-box;
  width: min(100% - 2rem, 78rem);
  margin: 0.7rem auto 0;
  padding: 0;
  color: var(--ui-text);
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 0.75rem;
  line-height: 1.25rem;
  list-style: none;
  text-transform: lowercase;

  li {
    display: inline-flex;
    gap: 0.4rem;
    align-items: center;
    white-space: nowrap;
  }
}

.scene-legend__glyph {
  width: 1.125rem;
  height: 1.125rem;
  color: var(--ui-primary);
}

.scene-legend__line {
  flex: none;
  width: 1.75rem;
  height: 0.625rem;
}

.scene-legend__ring {
  display: inline-block;
  flex: none;
  box-sizing: border-box;
  width: 0.75rem;
  height: 0.75rem;
  border: 2px solid var(--ui-primary);
  border-radius: 50%;
  background: var(--site-chip);
}
</style>
