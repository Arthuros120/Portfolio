<script setup lang="ts">
import { mapLanes, sideStops } from '~/scene/model/minimap'
import type { MapEntry } from '~/scene/model/stops'
import type { Timeline } from '~/scene/core/types/timeline'
import type { SceneStop } from '~/scene/core/types/stops'

// The mini-map above the scene (Spec 04, mockup `.mp`): every stop with its kind and short name, the years, the
// periods in lanes under the names, the boat where the camera is. A stop sails there, by the big wave on long hops.
const props = defineProps<{
  stops: SceneStop[]
  entries: MapEntry[]
  timeline: Timeline
  position: number
}>()
const emit = defineEmits<{ pick: [index: number] }>()

const { t } = useI18n()
const { reduced } = useA11y()
const scroller = useTemplateRef<HTMLElement>('scroller')
const inner = useTemplateRef<HTMLElement>('inner')
const wake = useTemplateRef<SVGElement>('wake')
const boat = useTemplateRef<HTMLElement>('boat')

// The waves are drawn long enough for the map's widest layout and stretched to it.
const SEA = `M0 5 q12.5 -5 25 0${' t25 0'.repeat(51)}`
const LANE = `M0 3 q12.5 -2.6 25 0${' t25 0'.repeat(47)}`

const lanes = computed(() => mapLanes(props.stops, props.timeline))
const side = computed(() => sideStops(props.position, props.stops, props.timeline))

// The map's width, read when it changes: the boat moves at each frame of a crossing, and must not measure the page then.
let width = 0
let progress = 0
let sizeWatch: ResizeObserver | undefined
onMounted(() => {
  sizeWatch = new ResizeObserver(([entry]) => {
    width = entry!.contentRect.width
    moveBoat(progress)
  })
  sizeWatch.observe(inner.value!)
})
onBeforeUnmount(() => sizeWatch?.disconnect())

/**
 * Puts the boat and its wake where the camera is. The stops sit in the middle of equal columns, the boat goes from one
 * to the next. Called up to sixty times a second, outside Vue (issue 228).
 * @param next How far the camera has gone, from 0 at the departure to 1 at the port to come.
 */
function moveBoat(next: number) {
  progress = next
  if (!boat.value || !wake.value) return
  const share = (next * (props.stops.length - 1) + 0.5) / props.stops.length
  boat.value.style.transform = `translateX(${(share * width).toFixed(1)}px)`
  wake.value.style.clipPath = `inset(-3px ${((1 - share) * 100).toFixed(2)}% -3px 0)`
}
defineExpose({ moveBoat })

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
        ref="inner"
        class="scene-map__inner"
        :style="{ '--columns': stops.length }"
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
          ref="wake"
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
          ref="boat"
          class="scene-map__boat"
          aria-hidden="true"
        >
          <SvgoBoat class="block h-full w-full" />
        </div>
      </div>
    </div>
  </nav>
</template>

<style lang="scss" scoped src="./SceneMinimap.scss"></style>
