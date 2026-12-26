<script setup lang="ts">
import type { MapEntry } from '~/scene/model/stops'
import { computeTimeline } from '~/scene/model/timeline'
import type { SceneMotion, SceneStatus } from '~/scene/core/types/view'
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
const chrome = useTemplateRef<HTMLElement>('chrome')
const minimap = useTemplateRef<{ $el: HTMLElement, moveBoat: (progress: number) => void }>('minimap')
let motion: SceneMotion = { portShift: 0, portPresence: 1, progress: 0 }
const timeline = computed(() => computeTimeline(props.stops))
const { reduced } = useA11y()
const away = useOutOfView(root)
const { status, drawn, sailTo, wind, windAt } = useSceneEngine(canvas, {
  stops: () => props.stops,
  reduced,
  measure: () => ({ textZone: textZone.value?.offsetHeight ?? 0, minimapBottom: mapBottom() }),
  onStatus: next => emit('status', next),
  onMotion: followMotion,
})
// The departure port's layer slides with the pier and is gone by mid-crossing (Spec 03): gone, it leaves the tab order.
const portGone = computed(() => status.value.portGone)
// Until the scene has measured its boat, the style sheet's place stands.
const portStyle = computed(() => (status.value.boatBottom
  ? { '--boat-bottom': `${status.value.boatBottom}px`, '--demo-x': `${status.value.demoX}px`, '--demo-y': `${status.value.demoY}px` }
  : {}))

// Moored at the departure port, the arrows are hidden; they fade in as the port's layer leaves (Spec 04).
const moored = computed(() => status.value.position === 0 && status.value.target === 0 && !status.value.busy)
// Arrows, mini-map, bubbles and legend are created when the boat starts to leave, still faded by `moored`: hidden at
// the port, they were a seventh of the first HTML and of its hydration (issue 146).
const leftPort = ref(false)
watch(moored, isMoored => leftPort.value ||= !isMoored, { immediate: true })
// Created under way, they take their place at once rather than at the next frame.
watch(chrome, () => followMotion(motion), { flush: 'post' })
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
  if (!drawn.value) return t('scene.loading')
  if (status.value.busy) return ''
  const stop = props.stops[status.value.position]
  if (!stop || stop.kind === 'start') return t('scene.atPort')
  if (stop.kind === 'call') return t('scene.atCall')
  const voices = stop.voices ? t('scene.voices', { n: stop.voices }, stop.voices) : ''
  return t('scene.atStep', { index: status.value.position, total: last.value - 1, title: stop.label }) + voices
})

// The words of the demonstration (Spec 03), for the pointer it shows: read once it plays, in the browser only.
const hint = computed(() => status.value.demo && !reduced.value
  ? t(window.matchMedia('(pointer: coarse)').matches ? 'scene.hintTouch' : 'scene.hint')
  : '')

/** Height kept for the mini-map while it does not exist yet, in rem: the picture must not move when it appears. */
const MAP_ROOM = 6.5

/**
 * Moves the layers that follow the picture: the port's slides with the pier as it fades, the arrows and the mini-map
 * take its place. Written on the elements, up to sixty times a second: Vue has nothing to render for it (issue 228).
 * @param next Where they are now.
 */
function followMotion(next: SceneMotion) {
  motion = next
  if (port.value) {
    port.value.style.transform = `translateX(${next.portShift}px)`
    port.value.style.opacity = String(next.portPresence)
  }
  if (chrome.value) chrome.value.style.opacity = String(1 - next.portPresence)
  minimap.value?.moveBoat(next.progress)
}

/**
 * Where the mini-map ends, from the top of the scene: on wide screens the picture starts under it.
 * @returns Its bottom, in pixels.
 */
function mapBottom(): number {
  const element = minimap.value?.$el
  if (!root.value) return 0
  if (!element) return Math.round(MAP_ROOM * Number.parseFloat(getComputedStyle(document.documentElement).fontSize))
  return Math.round(element.getBoundingClientRect().bottom - root.value.getBoundingClientRect().top)
}

/**
 * A click in the scene raises the wind where it landed.
 * @param event The click.
 */
function raiseWind(event: MouseEvent) {
  windAt(event.offsetX, event.offsetY)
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
      :data-away="away"
      tabindex="-1"
    >
      <canvas
        ref="canvas"
        class="path-scene__canvas"
        aria-hidden="true"
      />
      <Transition name="path-scene-still">
        <SceneStill v-if="!drawn" />
      </Transition>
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
        <!-- A pale pill until the engine can sail (Spec 24). -->
        <p
          class="path-scene__sail"
          :class="{ 'path-scene__sail--waiting': !drawn }"
          :inert="!drawn"
        >
          <UButton
            ref="sail"
            size="xl"
            icon="i-lucide-sailboat"
            class="path-scene__sail-button"
            :class="{ 'path-scene__sail-button--invite': drawn && !status.used && !reduced }"
            @click="wind(1)"
          >
            {{ t('hero.sail') }}
          </UButton>
        </p>
      </div>
      <Transition name="path-scene-hint">
        <p
          v-if="hint"
          class="path-scene__hint"
          aria-hidden="true"
        >
          {{ hint }}
        </p>
      </Transition>
      <div
        v-if="leftPort"
        ref="chrome"
        class="path-scene__chrome"
        :class="{ 'path-scene__chrome--moored': moored }"
        :inert="moored"
      >
        <UButton
          variant="outline"
          color="neutral"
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
