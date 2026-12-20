<script setup lang="ts">
// The host is small and joins the page's chunk: one request less (Spec 18); the engine itself loads in the worker.
import { SceneHost } from '~/scene/engine/host'
import { isBuoy } from '~/scene/model/kinds'
import type { MapEntry } from '~/scene/model/stops'
import { computeTimeline } from '~/scene/model/timeline'
import type { SceneStatus, SceneStop } from '~/scene/engine/types'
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

<style lang="scss" scoped>
.path-scene-frame {
  position: relative;
}

// Mockup `.mp`: across the content column, at the top of the scene; the step text follows under it.
.path-scene__sky {
  position: absolute;
  top: 0.5rem;
  right: max(0.5rem, calc(50% - 39.5rem));
  left: max(0.5rem, calc(50% - 39.5rem));
}

.path-scene__map {
  pointer-events: auto;
}

// Mockup `.now`: within the text zone on narrow screens, in the sky left of the boat from 75rem.
.path-scene__step {
  max-height: calc(var(--text-zone) - 5rem);
  margin: 0.15rem 0.5rem 0;
  overflow: hidden;

  @media (min-width: 75rem) {
    width: min(25rem, 31vw);
    max-height: none;
    margin: 0.85rem 0.5rem 0;
    overflow: visible;
  }
}

// Hidden while moored, like the rest of the chrome (Spec 04); from 75rem it sits in the sky, under the mini-map.
.path-scene-legend {
  transition: opacity 0.35s ease;

  &--moored {
    visibility: hidden;
    opacity: 0;
  }

  @media (min-width: 75rem) {
    position: absolute;
    z-index: 2;
    top: 6.7rem;
    right: max(1rem, calc(50% - 39rem));
    justify-content: flex-end;
    width: auto;
    margin: 0;
    pointer-events: none;
  }
}

.path-scene {
  // The text zone holds the step text above the scene on narrow screens (Spec 04, Placement).
  --text-zone: 18.75rem;
  --header: 3.5625rem;

  position: relative;
  height: calc(var(--text-zone) + clamp(18.75rem, calc(100svh - var(--text-zone) - var(--header)), 30rem));
  overflow: hidden;
  border-bottom: 1px solid var(--site-stage-border);
  // Sky and sea before the first frame.
  background: linear-gradient(var(--scene-day-sky-1), var(--scene-day-sky-3) 60%, var(--scene-day-sea-1) 60%, var(--scene-day-sea-5));

  :global(.dark) & {
    background: linear-gradient(var(--scene-night-sky-1), var(--scene-night-sky-3) 60%, var(--scene-night-sea-1) 60%, var(--scene-night-sea-5));
  }

  @media (min-width: 40rem) {
    --header: 4.0625rem;
  }

  @media (min-width: 75rem) {
    --text-zone: 0rem;

    height: clamp(33rem, calc(100svh - var(--header)), 50rem);
  }
}

.path-scene__canvas,
.path-scene__wind {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.path-scene__canvas {
  display: block;
}

.path-scene__text-zone {
  position: absolute;
  inset: 0 0 auto;
  height: var(--text-zone);
  pointer-events: none;
}

// The departure port's layer: it slides with the pier (the engine's shift) and fades out by mid-crossing.
.path-scene__port {
  position: absolute;
  z-index: 1;
  inset: 0;
  pointer-events: none;
  opacity: var(--port-presence, 1);
  transform: translateX(var(--port-shift, 0));

  &--gone {
    visibility: hidden;
  }
}

.path-scene__identity {
  // Over the click layer, but only its links and buttons take the pointer.
  position: absolute;
  inset: 0 1rem auto;
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: var(--text-zone);
  pointer-events: none;

  :deep(:is(a, button)) {
    pointer-events: auto;
  }

  // From 75rem the text sits in the sky beside the boat, down to the horizon.
  @media (min-width: 75rem) {
    right: calc(50% + 7rem);
    left: max(1rem, calc(50% - 39rem));
    height: 51.5%;
    padding-bottom: 1.5rem;
  }
}

// Spec 04: centred between the bottom of the moored boat and the bottom of the hero, at every size.
.path-scene__sail {
  position: absolute;
  top: calc((var(--boat-bottom, 70%) + 100%) / 2);
  left: 50%;
  margin: 0;
  transform: translate(-50%, -50%);
}

.path-scene__sail-button {
  min-height: 3rem;
  padding-inline: 1.125rem 1.375rem;
  font-weight: 600;
  pointer-events: auto;

  // A gentle loop, 1 to 1.14 every 3 s, until the first use of the scene (Spec 04, Arthur 2026-12-14).
  &--invite {
    animation: path-scene-invite 3s ease-in-out 1s infinite;
  }
}

@keyframes path-scene-invite {
  0%,
  46%,
  100% {
    transform: scale(1);
  }

  16%,
  26% {
    transform: scale(1.14);
  }
}

// The arrows (mockup `.arw`): three quarters down the scene, at the edges of the content column.
.path-scene__chrome {
  position: absolute;
  z-index: 1;
  inset: 0;
  pointer-events: none;
  opacity: calc(1 - var(--port-presence, 1));

  &--moored {
    visibility: hidden;
  }
}

.path-scene__arrow {
  position: absolute;
  top: calc(var(--text-zone) + (100% - var(--text-zone)) * 0.78);
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  margin-top: -1.375rem;
  pointer-events: auto;

  &--previous {
    left: 0.5rem;
  }

  &--next {
    right: 0.5rem;
  }

  &[aria-disabled='true'] {
    opacity: 0.4;
    cursor: default;
  }

  :deep(span) {
    width: 1.5rem;
    height: 1.5rem;
  }

  @media (min-width: 40rem) {
    width: 3rem;
    height: 3rem;
    margin-top: -1.5rem;

    &--previous {
      left: max(0.75rem, calc(50% - 39.25rem));
    }

    &--next {
      right: max(0.75rem, calc(50% - 39.25rem));
    }
  }
}

.path-scene__wind {
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}
</style>
