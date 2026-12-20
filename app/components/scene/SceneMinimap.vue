<script setup lang="ts">
import { mapLanes, sideStops } from '~/scene/model/minimap'
import type { MapEntry } from '~/scene/model/stops'
import type { Timeline } from '~/scene/model/timeline'
import type { SceneStop } from '~/scene/engine/types'

// The mini-map above the scene (Spec 04, mockup `.mp`): every stop with its kind and short name, the years, the
// periods in lanes under the names, the boat where the camera is. A stop sails there, by the big wave on long hops.
const props = defineProps<{
  stops: SceneStop[]
  entries: MapEntry[]
  timeline: Timeline
  position: number
  /** How far the camera has gone, from 0 at the departure to 1 at the port to come. */
  progress: number
}>()
const emit = defineEmits<{ pick: [index: number] }>()

const { t } = useI18n()
const { reduced } = useA11y()
const scroller = useTemplateRef<HTMLElement>('scroller')

// The waves are drawn long enough for the map's widest layout and stretched to it.
const SEA = `M0 5 q12.5 -5 25 0${' t25 0'.repeat(51)}`
const LANE = `M0 3 q12.5 -2.6 25 0${' t25 0'.repeat(47)}`

const lanes = computed(() => mapLanes(props.stops, props.timeline))
const side = computed(() => sideStops(props.position, props.stops, props.timeline))
// The stops sit in the middle of equal columns; the boat follows the camera between them.
const boatShare = computed(() => (props.progress * (props.stops.length - 1) + 0.5) / props.stops.length)

/**
 * The tone of a stop or of its lane: the one shown, those that run beside it, the others.
 * @param index The stop.
 * @returns Its tone.
 */
function toneOf(index: number): 'on' | 'live' | 'muted' {
  if (index === props.position) return 'on'
  return side.value.has(index) ? 'live' : 'muted'
}

/**
 * The year written at a stop: only at the first stop that opens it.
 * @param index The stop.
 * @returns The year, or nothing.
 */
function yearAt(index: number): string {
  const year = props.entries[index]?.year ?? ''
  return year && year !== props.entries[index - 1]?.year ? year : ''
}

/**
 * What a screen reader hears after a stop's name: its kind, and whether it runs beside the stop shown.
 * @param index The stop.
 * @returns The words.
 */
function describe(index: number): string {
  const stop = props.stops[index]!
  const words = stop.kind === 'start' || stop.kind === 'call' ? [] : [t(`kind.${stop.kind}`)]
  if (toneOf(index) === 'live') words.push(t('scene.beside'))
  return words.map(word => `, ${word}`).join('')
}

// On a narrow screen the map scrolls: it keeps the boat's stop in view.
watch(() => props.position, (position) => {
  const element = scroller.value
  if (!element || element.scrollWidth <= element.clientWidth + 2) return
  const x = ((position + 0.5) / props.stops.length) * element.scrollWidth
  element.scrollTo({ left: Math.max(0, x - element.clientWidth * 0.5), behavior: reduced.value ? 'auto' : 'smooth' })
})
</script>

<template>
  <nav
    class="scene-map"
    :aria-label="t('scene.map')"
  >
    <div
      ref="scroller"
      class="scene-map__scroll"
    >
      <div
        class="scene-map__inner"
        :style="{ '--boat': boatShare, '--columns': stops.length }"
      >
        <svg
          class="scene-map__sea"
          aria-hidden="true"
          viewBox="0 0 1300 10"
          preserveAspectRatio="none"
        ><path
          :d="SEA"
          vector-effect="non-scaling-stroke"
        /></svg>
        <svg
          class="scene-map__sea scene-map__sea--done"
          aria-hidden="true"
          viewBox="0 0 1300 10"
          preserveAspectRatio="none"
        ><path
          :d="SEA"
          vector-effect="non-scaling-stroke"
        /></svg>
        <div
          class="scene-map__lanes"
          aria-hidden="true"
        >
          <template
            v-for="lane in lanes"
            :key="lane.index"
          >
            <svg
              class="scene-map__lane"
              :class="`scene-map__lane--${toneOf(lane.index)}`"
              :style="{ top: `${3.5 + lane.lane * 5.5}px`, clipPath: `inset(-3px ${(1 - lane.to) * 100}% -3px ${lane.from * 100}%)` }"
              viewBox="0 0 1200 6"
              preserveAspectRatio="none"
            ><path
              :d="LANE"
              vector-effect="non-scaling-stroke"
            /></svg>
            <span
              class="scene-map__lane-end"
              :class="[`scene-map__lane--${toneOf(lane.index)}`, { 'scene-map__lane-end--open': lane.open }]"
              :style="{ top: `${3.5 + lane.lane * 5.5}px`, left: `${lane.to * 100}%` }"
            />
          </template>
        </div>
        <ol class="scene-map__stops">
          <li
            v-for="(entry, index) in entries"
            :key="index"
          >
            <button
              type="button"
              class="scene-map__stop"
              :class="[`scene-map__stop--${toneOf(index)}`, { 'scene-map__stop--past': index < position, 'scene-map__stop--call': stops[index]?.kind === 'call' }]"
              :aria-current="index === position ? 'step' : undefined"
              :title="entry.title"
              @click="emit('pick', index)"
            >
              <SceneGlyph
                :kind="stops[index]!.kind"
                class="scene-map__glyph"
              />
              <span
                class="scene-map__year"
                aria-hidden="true"
              >{{ yearAt(index) }}</span>
              <span
                class="scene-map__dot"
                aria-hidden="true"
              />
              <span class="scene-map__name">{{ entry.short }}</span>
              <span class="sr-only">{{ describe(index) }}</span>
            </button>
          </li>
        </ol>
        <div
          class="scene-map__boat"
          aria-hidden="true"
        >
          <SvgoBoat class="block h-full w-full" />
        </div>
      </div>
    </div>
  </nav>
</template>

<style lang="scss" scoped>
// Mockup `.mp`: the map spans the content column; under 64rem of room it scrolls, its edges fading.
.scene-map {
  --wave-line: 2.05rem;
  --lane-muted: color-mix(in srgb, var(--ui-text-muted) 62%, transparent);

  margin: 0;
}

.scene-map__scroll {
  overflow: auto hidden;
  overscroll-behavior-x: contain;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (max-width: 61.99rem) {
    // A mask only reads the alpha: any opaque colour does.
    mask-image: linear-gradient(90deg, transparent, currentcolor 1rem, currentcolor calc(100% - 1rem), transparent);
  }
}

.scene-map__inner {
  position: relative;
  min-width: 64rem;
}

.scene-map__sea {
  position: absolute;
  top: calc(var(--wave-line) - 5px);
  left: 0;
  width: 100%;
  height: 10px;
  overflow: visible;
  pointer-events: none;

  path {
    fill: none;
    stroke: var(--ui-text-muted);
    stroke-dasharray: 0.1 6;
    stroke-linecap: round;
    stroke-width: 1.6;
    opacity: 0.75;
  }

  &--done {
    clip-path: inset(-3px calc((1 - var(--boat, 0)) * 100%) -3px 0);

    path {
      stroke: var(--ui-primary);
      stroke-dasharray: none;
      stroke-width: 2;
      opacity: 1;
    }
  }
}

.scene-map__lanes {
  position: absolute;
  right: 0;
  bottom: 0.3rem;
  left: 0;
  height: 24px;
  pointer-events: none;
}

.scene-map__lane {
  --lane: var(--lane-muted);

  &--live {
    --lane: var(--ui-primary);
  }

  &--on {
    --lane: var(--ui-text-highlighted);
  }
}

svg.scene-map__lane {
  position: absolute;
  left: 0;
  width: 100%;
  height: 6px;
  margin-top: -3px;
  overflow: visible;

  path {
    fill: none;
    stroke: var(--lane);
    stroke-linecap: round;
    stroke-width: 1.5;
  }

  &.scene-map__lane--live path,
  &.scene-map__lane--on path {
    stroke-width: 2;
  }
}

.scene-map__lane-end {
  position: absolute;
  width: 5px;
  height: 5px;
  margin: -2.5px 0 0 -2.5px;
  border-radius: 50%;
  background: var(--lane);

  &.scene-map__lane--live,
  &.scene-map__lane--on {
    width: 6px;
    height: 6px;
    margin: -3px 0 0 -3px;
  }

  // A period still running ends with an arrow towards the port to come.
  &--open,
  &--open.scene-map__lane--live,
  &--open.scene-map__lane--on {
    width: 5px;
    height: 5px;
    margin: -3.4px 0 0 -6px;
    border: solid var(--lane);
    border-width: 1.6px 1.6px 0 0;
    border-radius: 0;
    background: none;
    transform: rotate(45deg);
  }
}

.scene-map__stops {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    min-width: 0;
  }
}

.scene-map__stop {
  position: relative;
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: center;
  min-width: 0;
  margin: 0;
  padding: 0.3rem 0.1rem 2.05rem;
  border: 0;
  border-radius: 0.5rem;
  background: none;
  color: var(--ui-text);
  font-size: 0.8125rem;
  font-weight: 500;
  line-height: 1.15;
  text-align: center;
  cursor: pointer;

  &:focus-visible {
    outline-offset: -2px;
  }

  &:hover .scene-map__name {
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.22em;
  }

  &--on {
    color: var(--ui-text-highlighted);

    .scene-map__name {
      font-weight: 600;
    }
  }
}

.scene-map__glyph {
  color: var(--ui-primary);
}

.scene-map__year {
  position: absolute;
  top: 0.62rem;
  left: calc(50% + 0.85rem);
  color: var(--ui-text-muted);
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 0.6875rem;
  line-height: 1;
  white-space: nowrap;
}

.scene-map__dot {
  position: absolute;
  top: var(--wave-line);
  left: 50%;
  box-sizing: border-box;
  width: 0.5rem;
  height: 0.5rem;
  margin: -0.25rem 0 0 -0.25rem;
  border: 1.5px solid var(--ui-text-muted);
  border-radius: 50%;
  background: var(--ui-bg);

  .scene-map__stop--past &,
  .scene-map__stop--on & {
    border-color: var(--ui-primary);
    background: var(--ui-primary);
  }

  .scene-map__stop--call & {
    border-style: dashed;
  }

  .scene-map__stop--live & {
    width: 0.75rem;
    height: 0.75rem;
    margin: -0.375rem 0 0 -0.375rem;
    border: 2px solid var(--ui-primary);
    background: var(--site-chip);
  }
}

.scene-map__name {
  max-width: 100%;
  margin-top: 1.05rem;
  overflow-wrap: anywhere;
  text-wrap: balance;
}

.scene-map__boat {
  position: absolute;
  z-index: 2;
  top: calc(var(--wave-line) - 1.5rem);
  left: calc(var(--boat, 0) * 100% - 2.05rem);
  width: 1.1rem;
  height: 1.55rem;
  pointer-events: none;
}
</style>
