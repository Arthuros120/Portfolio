<script setup lang="ts">
import { APPLICATION_STATUSES } from '#shared/admin/vocabulary'
import type { ApplicationStatus } from '#shared/admin/applicationRows'

// The crossing of an application (Spec 28, ergonomics of 2026-12-26; mockup V2 board AdminCandidature): the wave line of
// the screen is its status. The boat floats above the step reached, the line behind it is coloured, and a click on a
// step opens “Où en est cette candidature ?” on it. On a phone the steps are buoys, and the one reached is named.
const props = defineProps<{ status: ApplicationStatus }>()
const emit = defineEmits<{ mark: [status: ApplicationStatus] }>()
const { t } = useI18n()
const id = useId()
const reached = computed(() => APPLICATION_STATUSES.indexOf(props.status))
/** Where the boat floats, in hundredths of the line: above the middle of its step. */
const position = computed(() => (reached.value + 0.5) / APPLICATION_STATUSES.length * 100)
</script>

<template>
  <div
    class="crossing"
    :style="{ '--position': `${position}%` }"
  >
    <div
      class="crossing__wave"
      aria-hidden="true"
    >
      <svg
        v-for="part in ['rest', 'done']"
        :key="part"
        :class="`crossing__${part}`"
        focusable="false"
      >
        <defs>
          <pattern
            :id="`${id}-${part}`"
            width="36"
            height="34"
            patternUnits="userSpaceOnUse"
          >
            <path d="M0 26q9-7 18 0q9 7 18 0" />
          </pattern>
        </defs>
        <rect
          width="100%"
          height="34"
          :fill="`url(#${id}-${part})`"
        />
      </svg>
      <SvgoBoat class="crossing__boat" />
    </div>
    <ol
      class="crossing__steps"
      :aria-label="t('admin.applications.crossing.label')"
    >
      <li
        v-for="(step, index) in APPLICATION_STATUSES"
        :key="step"
        :class="{ 'crossing__step--past': index < reached }"
        :aria-current="index === reached ? 'step' : undefined"
      >
        <button
          type="button"
          :aria-label="t(`admin.applications.crossing.${index === reached ? 'current' : 'mark'}`, { status: t(`admin.applications.status.${step}`) })"
          @click="emit('mark', step)"
        >
          {{ t(`admin.applications.status.${step}`) }}
        </button>
      </li>
    </ol>
    <!-- On a phone the six names do not fit: the buoys stand alone, and the status reached is named under the boat.
         The buttons already say it to who does not see. -->
    <p
      class="crossing__now"
      :class="{ 'crossing__now--first': reached === 0, 'crossing__now--last': reached === APPLICATION_STATUSES.length - 1 }"
      aria-hidden="true"
    >
      {{ t(`admin.applications.status.${status}`) }}
    </p>
  </div>
</template>

<style lang="scss" scoped src="./ApplicationCrossing.scss"></style>
