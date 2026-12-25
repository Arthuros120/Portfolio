<script setup lang="ts">
import type { HeaderDock } from '~/composables/layout/useHeaderDock'
import type { SectionStart } from '~/composables/navigation/useCurrentSection'

// What makes the docked boat a scrollbar (Spec 25, mockup boards Ascenseur, AscenseurMobile and AscenseurEtats): the
// areas to press, and what shows under the pointer, a buoy where each section starts and the name of the one being
// read. Decorative for assistive technology and out of the tab order, as the line is: the keyboard scrolls the page.
const props = defineProps<{ dock: HeaderDock, starts: SectionStart[], current: string | null }>()
const isHeld = defineModel<boolean>('held', { required: true })

const { t } = useI18n()
const { held, press, pull, drop, release } = useBoatScrollbar(props.dock)
watch(held, value => (isHeld.value = value))
onBeforeUnmount(() => (isHeld.value = false))

// A mouse over the line, or a finger on it.
const hovered = ref(false)
const isShown = computed(() => hovered.value || held.value)
// Every buoy stands where the boat is as its section starts, so it passes a buoy as the name changes.
const buoys = computed(() => {
  if (!isShown.value) return []
  const reached = props.starts.findIndex(({ id }) => id === props.current)
  return props.starts.map(({ id, scroll }, index) => ({ id, isPassed: index <= reached, left: `${(props.dock.boatAt(scroll) - props.dock.left.value).toFixed(1)}px` }))
})
</script>

<template>
  <div
    class="boat-scrollbar"
    :class="{ 'is-held': held }"
    @pointerenter="hovered = true"
    @pointerleave="hovered = false"
    @pointerdown="press"
    @pointermove="pull"
    @pointerup="drop"
    @pointercancel="release"
  >
    <span
      v-for="buoy in buoys"
      :key="buoy.id"
      class="boat-scrollbar__buoy"
      :class="{ 'is-passed': buoy.isPassed }"
      :style="{ left: buoy.left }"
    />
    <span class="boat-scrollbar__boat" />
    <span
      v-if="isShown && current"
      class="boat-scrollbar__label"
    >{{ t(`nav.${current}`) }}</span>
  </div>
</template>

<style lang="scss" scoped>
// Over the wave line, 24 px high for a mouse: 6 px more on each side, above in the room left under the header's controls.
// On phones, where the line docks at the top of the screen, up to that edge.
.boat-scrollbar {
  --up: min(6px, var(--hp-free, 6px));

  position: absolute;
  inset: calc(-1 * var(--up)) 0 -6px;
  cursor: pointer;
  pointer-events: auto;
  // Sideways the finger pulls the boat, up and down it scrolls the page as usual.
  touch-action: pan-y;
  user-select: none;
  -webkit-tap-highlight-color: transparent;

  @media (width < 40rem) { --up: 19px; }

  &.is-held,
  &.is-held .boat-scrollbar__boat {
    cursor: grabbing;
  }
}

// The boat and what is around it, for the hand that grabs it. It grows downwards, away from the header's controls.
.boat-scrollbar__boat {
  position: absolute;
  top: 0;
  left: -14px;
  width: 28px;
  height: 100%;
  cursor: grab;
  transform: translateX(var(--hp-s, 0px));

  @media (pointer: coarse) {
    left: -22px;
    width: 44px;
    height: 44px;
  }
}

.boat-scrollbar__buoy {
  position: absolute;
  top: calc(var(--up) - 1px);
  width: 1.5px;
  height: 5px;
  margin-left: -0.75px;
  border-radius: 1px;
  background: var(--ui-primary);
  pointer-events: none;

  &::after {
    content: "";
    position: absolute;
    top: 5px;
    left: 50%;
    width: 8px;
    height: 8px;
    border: 1.5px solid var(--ui-primary);
    border-radius: 50%;
    background: var(--ui-bg);
    transform: translateX(-50%);
  }

  &.is-passed::after {
    background: var(--site-sail);
  }
}

// Under the header, held within the ends of the line, so within the screen.
.boat-scrollbar__label {
  position: absolute;
  top: calc(var(--up) + 17px);
  left: 0;
  padding: 1px 0.5rem;
  border: 1px solid var(--ui-bg-inverted);
  border-radius: var(--radius-md);
  background: var(--ui-bg-inverted);
  color: var(--ui-text-inverted);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1.25rem;
  white-space: nowrap;
  pointer-events: none;
  translate: clamp(0px, calc(var(--hp-s, 0px) - 50%), calc(var(--hp-w, 100vw) - 100%));

  @media (pointer: coarse) {
    top: 47px;
  }
}
</style>
