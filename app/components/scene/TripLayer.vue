<script setup lang="ts">
// The sea rises at the bottom of the screen and the boat crosses it while the page travels
// (Spec 02, mockup board Main `.trip`). Decorative: hidden from assistive technology, no pointer.
const trip = useTrip()
</script>

<template>
  <div
    v-if="trip"
    class="trip"
    :class="{ out: trip.out, back: trip.direction < 0 }"
    aria-hidden="true"
  >
    <svg
      class="trip-w"
      viewBox="0 0 1280 120"
      preserveAspectRatio="none"
    ><path
      fill="var(--scene-sea1)"
      d="M-160 34 q40 -16 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 V120 H-160 Z"
    /><path
      fill="var(--scene-sea2)"
      d="M-120 56 q30 -13 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V120 H-120 Z"
    /></svg>
    <span
      class="trip-b"
      :style="{ animationDuration: `${trip.duration}ms` }"
    ><SceneBoat class="trip-k block" /></span>
    <svg
      class="trip-w"
      viewBox="0 0 1280 120"
      preserveAspectRatio="none"
    ><path
      fill="var(--scene-sea3)"
      d="M-100 84 q25 -11 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V120 H-100 Z"
    /></svg>
  </div>
</template>

<style lang="scss" scoped>
$off-left: translateX(-6rem);
$off-right: translateX(calc(100vw + 1rem));

.trip {
  position: fixed;
  z-index: 40;
  inset: auto 0 0;
  height: 7.5rem;
  pointer-events: none;
  animation: trip-up 0.35s ease both;

  &.out {
    animation: trip-down 0.42s ease both;
  }
}

.trip-w {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.trip-b {
  position: absolute;
  bottom: 1.85rem;
  left: 0;
  width: 5rem;
  animation: trip-x 2s cubic-bezier(0.45, 0.05, 0.55, 0.95) both;
}

.trip-k {
  transform-origin: 50% 90%;
  animation: trip-rock 1.5s ease-in-out infinite;
}

.back {
  .trip-b { animation-name: trip-xb; }
  .trip-k { transform: scaleX(-1); }
}

@keyframes trip-x { from { transform: $off-left; } to { transform: $off-right; } }
@keyframes trip-xb { from { transform: $off-right; } to { transform: $off-left; } }
@keyframes trip-up { from { transform: translateY(100%); } to { transform: none; } }
@keyframes trip-down { from { transform: none; } to { transform: translateY(100%); } }

@keyframes trip-rock {
  0%,
  100% { rotate: -1.4deg; }
  50% { rotate: 1.6deg; translate: 0 2px; }
}
</style>
