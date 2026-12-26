<script setup lang="ts">
// The wave line opening each section (Spec 12, mockup board Main `.sh`): the boat goes a little
// further at each section, once the line is on screen. The first one docks under the header
// (useHeaderDock). Decorative; static with reduced motion.
const props = defineProps<{ step: 0 | 1 | 2 | 3 | 4 | 5 }>()
const stops = ['1.1rem', '4%', '20%', '36%', '52%', '68%', '84%']
const el = useTemplateRef<HTMLElement>('el')
const seen = ref(false)
let observer: IntersectionObserver | undefined

onMounted(() => {
  if (!('IntersectionObserver' in window)) return void (seen.value = true)
  observer = new IntersectionObserver((entries) => {
    if (entries.some(entry => entry.isIntersecting)) {
      seen.value = true
      observer?.disconnect()
    }
  }, { threshold: 0.9 })
  observer.observe(el.value!)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div
    ref="el"
    class="sh"
    :class="{ seen }"
    :data-wave-first="props.step === 0 ? '' : undefined"
    :style="{ '--from': stops[props.step], '--to': stops[props.step + 1] }"
    aria-hidden="true"
  >
    <SvgoBoat class="sh-b" />
  </div>
</template>

<style lang="scss" scoped>
$wave: 12px;
$sail: 1.5s var(--ease-sea);

.sh {
  position: relative;
  height: 3rem;
  margin: 0 0 1.25rem;

  // The way ahead, then the way done over it. Drawn by the style sheet: each section shows one, and each element counts
  // in the page's EcoIndex (issue 231).
  &::before,
  &::after {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: $wave;
    background: var(--ui-border-accented);
    content: "";
    mask: var(--site-wave-line) 0 0 / 50px $wave repeat-x;
  }

  &::after {
    width: var(--from);
    background: var(--site-sail);
    mask-image: var(--site-wave-line-done);
    transition: width $sail;
  }

  &.seen {
    &::after { width: var(--to); }
    .sh-b { left: var(--to); }
  }
}

.sh-b {
  position: absolute;
  z-index: 1;
  bottom: 1px;
  left: var(--from);
  width: 2.1rem;
  height: auto;
  margin-left: -1.05rem;
  transition: left $sail;
}
</style>
