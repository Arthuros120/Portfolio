<script setup lang="ts">
import type { Step } from '#shared/content/path'

// The recommendations spoken in the scene (Spec 20): over each speaker's head a small bubble, a real button, whose "..."
// hops; hover or focus turns it into an invitation, and a click opens the full bubble, real HTML attached to the
// speaker. The canvas only draws the people; the engine tells where their heads are.
const props = defineProps<{
  /** The step the boat is at. */
  step: Step | null
  /** The engine's `x,y,side` heads, joined by `;` (SceneStatus.speakers). */
  speakers: string
  /** The first pixel from the top of the scene where a bubble may sit: under the text zone or the mini-map. */
  ceiling: number
  /** The step text, which a full bubble never covers. */
  avoid: HTMLElement | null
}>()
const emit = defineEmits<{ room: [room: boolean] }>()

const { locale, t } = useI18n()
const { reduced } = useA11y()
const { open: openDetails } = useDetailModal('step')
// Once the visitor has opened one, the small bubbles stop wiggling for the rest of the visit (Spec 20).
const heard = useState('scene-bubbles-heard', () => false)
const detailsAt = useState<string>('step-details-at', () => '')
const root = useTemplateRef<HTMLElement>('root')
const full = useTemplateRef<HTMLElement>('full')
const opened = ref<number | null>(null)
const invited = ref<number | null>(null)
const fullStyle = ref<Record<string, string>>({ visibility: 'hidden' })
let inviteTimers: ReturnType<typeof setTimeout>[] = []

/** The heads of the speakers, with the recommendation each one speaks. */
const heads = computed(() => {
  const recommendations = props.step?.recommendations ?? []
  if (!props.speakers) return []
  return props.speakers.split(';').map((entry, index) => {
    const [x, y, side] = entry.split(',').map(Number) as [number, number, number]
    return { x, y, side, recommendation: recommendations[index]! }
  }).filter(head => head.recommendation)
})

// A full bubble needs about 9.5rem above the head; with less, the step text's link opens the details instead.
const room = computed(() => heads.value.every(head => head.y - props.ceiling >= 152))
watch(room, value => emit('room', value), { immediate: true })

/**
 * The speaker's name for the button's label: the author, or the role of one who signs by role alone.
 * @param index The speaker.
 * @returns The name.
 */
function nameOf(index: number): string {
  const recommendation = heads.value[index]!.recommendation
  return recommendation.author ?? recommendation.role[locale.value as 'fr' | 'en']
}

/**
 * The invitation a speaker gives: a word for a quote, a letter for a letter alone.
 * @param index The speaker.
 * @returns The sentence.
 */
function invitation(index: number): string {
  return heads.value[index]!.recommendation.quote ? t('recs.inviteQuote') : t('recs.inviteLetter')
}

// On arrival the first speaker invites by itself once, after a second, for four seconds (Spec 20).
watch(() => props.speakers, (speakers) => {
  close()
  inviteTimers.forEach(clearTimeout)
  invited.value = null
  if (!speakers || !room.value) return
  inviteTimers = [setTimeout(() => invited.value = 0, 1000), setTimeout(() => invited.value = null, 5000)]
})
onBeforeUnmount(() => inviteTimers.forEach(clearTimeout))

/**
 * Opens the full bubble of a speaker, places it, and moves the focus into it.
 * @param index The speaker.
 */
async function open(index: number) {
  heard.value = true
  invited.value = null
  fullStyle.value = { visibility: 'hidden' }
  opened.value = index
  await nextTick()
  const place = placeBubble(index)
  if (!place) {
    // No place that leaves the step text clear: the details show the same words (Spec 20, no room).
    opened.value = null
    detailsAt.value = 'recommendations'
    openDetails(props.step!.id)
    return
  }
  fullStyle.value = place
  // A hidden element takes no focus: wait until the placed bubble is shown.
  await nextTick()
  full.value?.focus({ preventScroll: true })
}

/**
 * Closes the full bubble.
 * @param refocus Gives the focus back to the speaker's small bubble (Escape and the close button).
 */
function close(refocus = false) {
  const index = opened.value
  opened.value = null
  if (refocus && index !== null) void nextTick(() => root.value?.querySelectorAll<HTMLElement>('.scene-bubble')[index]?.focus())
}

/**
 * Where the full bubble goes: above the head, its tail on the speaker, reaching away from the boat; the other way if
 * that covers the step text, inside the scene. Null when neither way leaves the step text clear.
 * @param index The speaker.
 * @returns Its position, or null.
 */
function placeBubble(index: number): Record<string, string> | null {
  const box = full.value
  const scene = root.value
  if (!box || !scene) return null
  const head = heads.value[index]!
  const width = box.offsetWidth
  const height = box.offsetHeight
  const top = head.y - 12 - height
  const sceneRect = scene.getBoundingClientRect()
  const text = props.avoid?.getBoundingClientRect()
  for (const side of [head.side, -head.side]) {
    // The tail sits 1.5rem in from the bubble's edge nearest the boat.
    const left = Math.min(Math.max(side < 0 ? head.x + 24 - width : head.x - 24, 8), sceneRect.width - width - 8)
    const covers = text && text.height > 0
      && left < text.right - sceneRect.left && left + width > text.left - sceneRect.left
      && top < text.bottom - sceneRect.top && top + height > text.top - sceneRect.top
    if (top >= props.ceiling && !covers) return { 'left': `${left}px`, 'top': `${top}px`, '--tail': `${head.x - left}px` }
  }
  return null
}
</script>

<template>
  <div
    v-if="heads.length && room"
    ref="root"
    class="scene-bubbles"
  >
    <template
      v-for="(head, index) in heads"
      :key="`${step?.id}-${index}`"
    >
      <button
        v-show="opened !== index"
        type="button"
        class="scene-bubble"
        :class="{
          'scene-bubble--invite': invited === index,
          'scene-bubble--left': head.side < 0,
          'scene-bubble--wiggle': !heard && !reduced,
        }"
        :style="{ left: `${head.x}px`, top: `${head.y}px` }"
        :aria-label="t('recs.speaker', { name: nameOf(index) })"
        :aria-expanded="opened === index"
        @mouseenter="invited = index"
        @mouseleave="invited = null"
        @focus="invited = index"
        @blur="invited = null"
        @click="open(index)"
      >
        <span
          v-if="invited === index"
          aria-hidden="true"
        >{{ invitation(index) }}</span>
        <span
          v-else
          class="scene-bubble__dots"
          aria-hidden="true"
        ><span /><span /><span /></span>
      </button>
    </template>
    <div
      v-if="opened !== null"
      ref="full"
      class="scene-bubble-full"
      :style="fullStyle"
      tabindex="-1"
      @keydown.esc.stop="close(true)"
    >
      <RecommendationFigure :recommendation="heads[opened]!.recommendation" />
      <UButton
        variant="ghost"
        color="neutral"
        size="sm"
        icon="i-lucide-x"
        class="scene-bubble-full__close"
        :aria-label="t('recs.close')"
        @click="close(true)"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped src="./SceneBubbles.scss"></style>
