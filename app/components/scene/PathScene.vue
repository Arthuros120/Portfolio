<script setup lang="ts">
// The host is small and joins the page's chunk: one request less (Spec 18); the engine itself loads in the worker.
import { SceneHost } from '~/scene/engine/host'
import { isBuoy } from '~/scene/model/kinds'
import type { MapEntry } from '~/scene/model/stops'
import { computeTimeline } from '~/scene/model/timeline'
import type { SceneStatus } from '~/scene/core/types/view'
import type { SceneStop } from '~/scene/core/types/stops'
import type { Step } from '#shared/content/path'

// The boat scene (Spec 04): one canvas that only draws the picture, every fact stays in the HTML. The box is
// reserved by the style sheet and painted with the sky and the sea, so nothing shifts when the scene starts.
const props = defineProps<{
  stops: SceneStop[]
  /** The mini-map's words for each stop. */
  entries: MapEntry[]
  /** The visible steps of path.yaml in the order of the voyage, for the step text beside the boat. */
  steps: Step[]
  /** Every step of path.yaml, for the steps run alongside. */
  path: Step[]
}>()
const emit = defineEmits<{ status: [status: SceneStatus] }>()

const { t } = useI18n()
const root = useTemplateRef<HTMLElement>('root')
const port = useTemplateRef<HTMLElement>('port')
const sail = useTemplateRef<{ $el: HTMLElement }>('sail')
const nextArrow = useTemplateRef<{ $el: HTMLElement }>('nextArrow')
const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const textZone = useTemplateRef<HTMLElement>('textZone')
const minimap = useTemplateRef<{ $el: HTMLElement }>('minimap')
const timeline = computed(() => computeTimeline(props.stops, isBuoy))
const colorMode = useColorMode()
const { reduced } = useA11y()
const modalOpen = useAnyModalOpen()
let engine: SceneHost | undefined
// Where the boat is, for the page and its tests; the HTML layers of #25 to #27 read it too.
const status = ref<SceneStatus>({ position: 0, target: 0, busy: false, portShift: 0, portPresence: 1, boatBottom: 0, used: false, progress: 0, speakers: '' })
// The departure port's layer slides with the pier and is gone by mid-crossing (Spec 03): gone, it leaves the tab order.
/** Whether the engine has drawn its first frame: until then the frame shows a skeleton of the sea (Spec 04). */
const drawn = ref(false)
const portGone = computed(() => status.value.portPresence <= 0.01)
const portStyle = computed(() => ({
  '--port-shift': `${status.value.portShift}px`,
  '--port-presence': status.value.portPresence,
  // Until the scene has measured its boat, the style sheet's place stands.
  ...(status.value.boatBottom ? { '--boat-bottom': `${status.value.boatBottom}px` } : {}),
}))

/** Starts the engine in a worker, or on the page where the browser has no OffscreenCanvas. */
function startEngine() {
  if (!canvas.value) return
  engine = new SceneHost(canvas.value, {
    stops: props.stops,
    position: 0,
    night: colorMode.value === 'dark',
    reduced: reduced.value,
    measure: () => ({ textZone: textZone.value?.offsetHeight ?? 0, minimapBottom: mapBottom() }),
    onStatus: (next) => {
      drawn.value = true
      status.value = next
      emit('status', next)
    },
  })
  engine.setPaused(modalOpen.value)
}

onMounted(() => {
  // The scene waits for an idle moment after the first paint: it must not delay what the first screen shows
  // (Spec 04, the identity text stays the LCP).
  if ('requestIdleCallback' in window) requestIdleCallback(() => startEngine(), { timeout: 2000 })
  else setTimeout(startEngine, 200)
})
onBeforeUnmount(() => engine?.destroy())

watch(() => colorMode.value, mode => engine?.setNight(mode === 'dark'))
watch(reduced, value => engine?.setReduced(value))
// The scene pauses behind a modal (Spec 04).
watch(modalOpen, open => engine?.setPaused(open))
// Moored at the departure port, the arrows are hidden; they fade in as the port's layer leaves (Spec 04).
const moored = computed(() => status.value.portPresence >= 0.99)
// Arrows, mini-map, bubbles and legend are created when the boat starts to leave, still faded by `moored`: hidden at
// the port, they were a seventh of the first HTML and of its hydration (issue 146).
const leftPort = ref(false)
watch(() => status.value.portPresence < 1, leaving => leftPort.value ||= leaving, { immediate: true })
const last = computed(() => props.stops.length - 1)
// Focus is never lost when the port's layer leaves or returns (Specs 04, 13): it passes from the sail control to the
// next arrow, and back on return.
watch(portGone, (gone) => {
  if (gone && port.value?.contains(document.activeElement)) nextArrow.value?.$el.focus({ preventScroll: true })
})
watch(moored, (isMoored) => {
  if (isMoored && root.value?.querySelector('.path-scene__chrome')?.contains(document.activeElement)) {
    // The layer was inert while away: the control can take the focus once Vue has rendered it back.
    void nextTick(() => sail.value?.$el.focus({ preventScroll: true }))
  }
})

// The step text shows where the boat is, and leaves the sky to the name on the way back to the port (mockup).
const textShown = computed(() => status.value.position > 0 && !(status.value.busy && status.value.target === 0))
const textStep = computed(() => props.steps[status.value.position - 1] ?? null)
// Recommendations speak in bubbles (Spec 20), under the text zone and the mini-map; without room, a link of the step
// text opens them in the details. The ceiling is read again whenever the speakers change.
const stepText = useTemplateRef<{ $el: HTMLElement }>('stepText')
const bubblesRoom = ref(true)
const ceiling = computed(() => (status.value.speakers ? Math.max(textZone.value?.offsetHeight ?? 0, mapBottom()) + 8 : 0))

// Step changes are announced once the boat has arrived (Spec 04): a polite live region, never the canvas.
const announcement = computed(() => {
  if (status.value.busy) return ''
  const stop = props.stops[status.value.position]
  if (!stop || stop.kind === 'start') return t('scene.atPort')
  if (stop.kind === 'call') return t('scene.atCall')
  const voices = stop.voices ? t('scene.voices', { n: stop.voices }, stop.voices) : ''
  return t('scene.atStep', { index: status.value.position, total: last.value - 1, title: stop.label }) + voices
})

/**
 * Where the mini-map ends, from the top of the scene: on wide screens the picture starts under it.
 * @returns Its bottom, in pixels.
 */
function mapBottom(): number {
  const element = minimap.value?.$el
  if (!element || !root.value) return 0
  return Math.round(element.getBoundingClientRect().bottom - root.value.getBoundingClientRect().top)
}

/**
 * A stop of the mini-map: the boat sails there, passing every stop on the way.
 * @param index The stop.
 */
function sailTo(index: number) {
  engine?.goTo(index)
}

/**
 * A gust from behind or a headwind: one step forward or back. The engine ignores it while the boat is under way.
 * @param direction 1 forward, -1 back.
 */
function wind(direction: number) {
  engine?.wind(direction)
}

/**
 * A click in the scene raises the wind where it landed.
 * @param event The click.
 */
function raiseWind(event: MouseEvent) {
  engine?.windAt(event.offsetX, event.offsetY)
}
</script>

<template>
  <div class="path-scene-frame">
    <div
      ref="root"
      class="path-scene"
      :style="portStyle"
      :data-position="status.position"
      :data-busy="status.busy"
      :data-drawn="drawn"
      tabindex="-1"
    >
      <canvas
        ref="canvas"
        class="path-scene__canvas"
        aria-hidden="true"
      />
      <div
        ref="textZone"
        class="path-scene__text-zone"
        aria-hidden="true"
      />
      <!-- The click raises the wind; keyboard visitors have the sail control and the arrows. -->
      <button
        type="button"
        class="path-scene__wind"
        tabindex="-1"
        aria-hidden="true"
        @click="raiseWind"
      />
      <!-- The identity layer of the departure port (Spec 03), server-rendered: the LCP of the page. -->
      <div
        ref="port"
        class="path-scene__port"
        :class="{ 'path-scene__port--gone': portGone }"
        :inert="portGone"
      >
        <div class="path-scene__identity">
          <slot />
        </div>
        <p class="path-scene__sail">
          <UButton
            ref="sail"
            size="xl"
            icon="i-lucide-sailboat"
            :label="t('hero.sail')"
            class="path-scene__sail-button"
            :class="{ 'path-scene__sail-button--invite': !status.used && !reduced }"
            @click="wind(1)"
          />
        </p>
      </div>
      <div
        v-if="leftPort"
        class="path-scene__chrome"
        :class="{ 'path-scene__chrome--moored': moored }"
        :inert="moored"
      >
        <UButton
          variant="outline"
          icon="i-lucide-chevron-left"
          class="path-scene__arrow path-scene__arrow--previous"
          :aria-label="t('scene.previous')"
          :title="t('scene.previous')"
          :aria-disabled="status.position === 0"
          @click="wind(-1)"
        />
        <UButton
          ref="nextArrow"
          icon="i-lucide-chevron-right"
          class="path-scene__arrow path-scene__arrow--next"
          :aria-label="t('scene.next')"
          :title="t('scene.next')"
          :aria-disabled="status.position === last"
          @click="wind(1)"
        />
        <!-- The sky's column: the mini-map, then the step text under it. -->
        <div class="path-scene__sky">
          <SceneMinimap
            ref="minimap"
            class="path-scene__map"
            :stops="stops"
            :entries="entries"
            :timeline="timeline"
            :position="status.position"
            :progress="status.progress"
            @pick="sailTo"
          />
          <SceneStepText
            v-if="textShown"
            :key="status.position"
            ref="stepText"
            class="path-scene__step"
            :step="textStep"
            :number="status.position"
            :total="steps.length"
            :path="path"
            :voices="bubblesRoom ? 0 : textStep?.recommendations?.length ?? 0"
          />
        </div>
        <SceneBubbles
          :step="textStep"
          :speakers="status.speakers"
          :ceiling="ceiling"
          :avoid="stepText?.$el ?? null"
          @room="room => bubblesRoom = room"
        />
      </div>
      <p
        class="sr-only"
        aria-live="polite"
      >
        {{ announcement }}
      </p>
    </div>
    <SceneLegend
      v-if="leftPort"
      class="path-scene-legend"
      :class="{ 'path-scene-legend--moored': moored }"
    />
  </div>
</template>

<style lang="scss" scoped src="./PathScene.scss"></style>
