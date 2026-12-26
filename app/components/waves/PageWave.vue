<script setup lang="ts">
// The wave that hides the screen while the page changes (Spec 02): the sea of the travels (TripLayer), as tall as the
// window. Decorative: hidden from assistive technology, no pointer.
const { phase } = usePageWave()

/** Ends a phase with the animation of the front swell, the last to stop. */
function endPhase() {
  if (phase.value === 'rising') phase.value = 'covering'
  else if (phase.value === 'falling') phase.value = null
}
</script>

<template>
  <div
    v-if="phase"
    class="page-wave"
    :class="`is-${phase}`"
    aria-hidden="true"
  >
    <div class="page-wave__swell page-wave__swell--back">
      <SvgoTripSeaBack class="page-wave__crest" />
    </div>
    <div
      class="page-wave__swell page-wave__swell--front"
      @animationend.self="endPhase"
    >
      <SvgoTripSeaFront class="page-wave__crest" />
      <SvgoPageWaveFoam class="page-wave__crest page-wave__crest--foam" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
$crest: 7.5rem;

.page-wave {
  position: fixed;
  z-index: 100;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

// Each swell is a crest above a full window of water; resting, its crest is above the window.
.page-wave__swell {
  position: absolute;
  inset: 0 -4rem;
  background: var(--swell);
}

.page-wave__swell--back { --swell: var(--scene-sea2); }
.page-wave__swell--front { --swell: var(--scene-sea3); }

.page-wave__crest {
  position: absolute;
  bottom: calc(100% - 1px); // no hairline between the crest and its water
  left: 0;
  width: 100%;
  min-width: 60rem; // on a phone the crests keep their shape
  height: $crest;
}

.page-wave__crest--foam { opacity: 0.85; }

.is-rising .page-wave__swell { animation: page-wave-rise 0.5s cubic-bezier(0.3, 0.1, 0.3, 1) both; }
.is-rising .page-wave__swell--front { animation-delay: 0.08s; }
.is-falling .page-wave__swell { animation: page-wave-fall 0.6s cubic-bezier(0.6, 0, 0.7, 0.6) both; }

// The water rolls sideways while it moves, one way going up and back going down.
@keyframes page-wave-rise {
  from { transform: translate(-3rem, calc(100% + #{$crest})); }
  to { transform: none; }
}

@keyframes page-wave-fall {
  from { transform: none; }
  to { transform: translate(3rem, calc(100% + #{$crest})); }
}
</style>
