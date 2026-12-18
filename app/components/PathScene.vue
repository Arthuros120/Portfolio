<script setup lang="ts">
// The host is small and joins the page's chunk: one request less (Spec 18); the engine itself loads in the worker.
import { SceneHost } from '~/scene/host'
import type { SceneStatus, SceneStop } from '~/scene/types'

// The boat scene (Spec 04): one canvas that only draws the picture, every fact stays in the HTML. The box is
// reserved by the style sheet and painted with the sky and the sea, so nothing shifts when the scene starts.
const props = defineProps<{ stops: SceneStop[] }>()
const emit = defineEmits<{ status: [status: SceneStatus] }>()

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const textZone = useTemplateRef<HTMLElement>('textZone')
const colorMode = useColorMode()
const { reduced } = useA11y()
const modalOpen = useAnyModalOpen()
let engine: SceneHost | undefined
// Where the boat is, for the page and its tests; the HTML layers of #25 to #27 read it too.
const status = ref<SceneStatus>({ position: 0, target: 0, busy: false })

/** Starts the engine in a worker, or on the page where the browser has no OffscreenCanvas. */
function startEngine() {
  if (!canvas.value) return
  engine = new SceneHost(canvas.value, {
    stops: props.stops,
    position: 0,
    night: colorMode.value === 'dark',
    reduced: reduced.value,
    measure: () => ({ textZone: textZone.value?.offsetHeight ?? 0, minimapBottom: 0 }),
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

/**
 * A click in the scene raises the wind where it landed.
 * @param event The click.
 */
function raiseWind(event: MouseEvent) {
  engine?.windAt(event.offsetX, event.offsetY)
}
</script>

<template>
  <div
    class="path-scene"
    :data-position="status.position"
    :data-busy="status.busy"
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
    <!-- The click raises the wind; keyboard visitors get named controls of their own (#26). -->
    <button
      type="button"
      class="path-scene__wind"
      tabindex="-1"
      aria-hidden="true"
      @click="raiseWind"
    />
    <!-- The identity layer of the departure port (Spec 03), server-rendered: the LCP of the page. -->
    <div class="path-scene__identity">
      <slot />
    </div>
  </div>
</template>

<style lang="scss" scoped>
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

.path-scene__identity {
  // Over the click layer, but only its links and buttons take the pointer.
  position: absolute;
  z-index: 1;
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

.path-scene__wind {
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}
</style>
