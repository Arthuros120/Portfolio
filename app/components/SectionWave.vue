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
    <WaveStroke class="sh-l" />
    <span class="sh-d"><WaveStroke done /></span>
    <span class="sh-b"><SceneBoat class="block h-auto w-full" /></span>
  </div>
</template>

<style lang="scss" scoped>
$wave: 12px;
$sail: 1.5s var(--ease-sea);

.sh {
  position: relative;
  height: 3rem;
  margin: 0 0 1.25rem;

  &.seen {
    .sh-d { width: var(--to); }
    .sh-b { left: var(--to); }
  }
}

.sh-l,
.sh-d {
  position: absolute;
  bottom: 0;
  left: 0;
  height: $wave;
}

.sh-l {
  width: 100%;
}

.sh-d {
  width: var(--from);
  overflow: hidden;
  transition: width $sail;

  svg {
    display: block;
    width: 100vw;
  }
}

.sh-b {
  position: absolute;
  bottom: 1px;
  left: var(--from);
  width: 2.1rem;
  margin-left: -1.05rem;
  transition: left $sail;
}
</style>
