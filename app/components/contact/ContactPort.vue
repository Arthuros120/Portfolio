<script setup lang="ts">
// The contact port (Spec 09, mockup `.port`): the port still to be built, drawn in dashes, where the boat moors at the
// end of the page. Decorative: hidden from assistive technology. The boat is moored without JavaScript and with
// reduced motion; after the travel to the contact it sails in (`arriving`), and a bottle leaves when the visitor writes.
// The travel (app/plugins/travel.client.ts) adds `port--away` then `port--arriving` to move the boat.
defineProps<{
  /** Whether the message in a bottle has left. */
  sent: boolean
}>()

const root = useTemplateRef<HTMLElement>('root')
const away = useOutOfView(root)
</script>

<template>
  <div
    ref="root"
    class="port"
    :class="{ 'port--sent': sent }"
    :data-away="away"
    aria-hidden="true"
  >
    <SvgoContactPort />
  </div>
</template>

<!-- Not scoped: the picture is an SVG file (app/assets/svg/contact-port.svg), and its port__ classes are unique. -->
<style lang="scss">
.port {
  position: relative;
  overflow: hidden;
  background: var(--scene-sea3);
}

// The whole width of the screen, growing with it (Spec 09, mockup v8); shorter on phones.
.port__picture {
  display: block;
  width: 100%;
  height: clamp(13rem, 24vw, 21rem);
  margin-bottom: -2px;

  @media (width < 40rem) {
    height: 11.5rem;
  }
}

.port__sky-top { stop-color: var(--port-sky); }
.port__sky-low { stop-color: var(--port-sky-low); }
.port__sun { fill: var(--port-sun); }
.port__halo { fill: var(--site-accent); opacity: 0.13; }
.port__halo--inner { opacity: 0.2; }
.port__cloud { fill: var(--port-cloud); }

.port__gull {
  fill: none;
  stroke: var(--port-gull);
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.6;
}

.port__coast { fill: var(--port-coast); }
.port__rock { fill: var(--port-isle); }
.port__hatch { fill: none; stroke: var(--port-hatch); stroke-width: 1; }
.port__haze-top { stop-color: var(--port-haze); stop-opacity: 0; }
.port__haze-low { stop-color: var(--port-haze); stop-opacity: var(--port-haze-opacity); }
.port__sea-far { fill: var(--scene-sea1); }
.port__sea-middle { fill: var(--scene-sea2); }
.port__sea-near { fill: var(--scene-sea3); }

.port__foam {
  fill: none;
  stroke: var(--port-foam);
  stroke-linecap: round;
  stroke-width: 1.3;
  opacity: calc(var(--port-foam-opacity) * 0.75);
}

.port__lighthouse { fill: var(--port-lighthouse); }
.port__lighthouse-band { fill: var(--port-lighthouse-band); }
.port__lighthouse-cap { fill: var(--port-lighthouse-cap); }
.port__lamp { fill: var(--site-accent); }

.port__beam {
  fill: var(--site-accent);
  opacity: var(--port-beam-opacity);
  animation: port-beam 4.5s ease-in-out infinite;
}

// The pontoon still to be built: the visitor's own port, in dashes.
.port__ghost :is(path, rect, circle) {
  fill: none;
  stroke: var(--port-ghost);
  stroke-dasharray: 5.5 4;
  stroke-linejoin: round;
  stroke-width: 1.7;
}

.port__ghost .port__ghost-solid {
  stroke-dasharray: none;
  stroke-linecap: round;
}

.bottle__glass { fill: var(--port-foam); stroke: var(--scene-hull); stroke-linejoin: round; stroke-width: 1.1; }
.bottle__paper { fill: var(--scene-jib); }
.bottle__ribbon { fill: var(--scene-sail); }
.bottle__cork { fill: var(--port-pile); }

.port__swell { animation: port-swell 14s linear infinite; }
.port__swell--middle { --swell-length: -120px; animation-duration: 10s; }
.port__swell--near { --swell-length: -100px; animation-duration: 7s; }

.port__boat {
  --boat-from: -140px;
  --boat-at: 742px;

  transform: translate(var(--boat-at), 216px);

  // On phones the picture is cut on its left: the boat moors further right and comes from nearer.
  @media (width < 40rem) {
    --boat-from: 600px;
    --boat-at: 812px;
  }
}

.port--away .port__boat { opacity: 0; }
.port--arriving .port__boat { animation: port-boat-in 2.6s cubic-bezier(0.22, 0.7, 0.2, 1) both; }
.port__boat-rock { animation: port-boat-rock 4.2s ease-in-out infinite; }

.port__bottle {
  opacity: 0;
  transform: translate(1010px, 226px) rotate(-16deg);
}

.port--sent .port__bottle {
  opacity: 1;
  animation: port-bottle 3s cubic-bezier(0.3, 0.5, 0.3, 1) both;
}

// Out of view, the loops wait (issue 230); the boat's arrival and the bottle play once and are left alone.
.port[data-away="true"] :is(.port__swell, .port__boat-rock, .port__beam) {
  animation-play-state: paused;
}

@keyframes port-beam {
  0%,
  100% { opacity: calc(var(--port-beam-opacity) * 0.3); }
  50% { opacity: var(--port-beam-opacity); }
}

@keyframes port-swell {
  to { transform: translateX(var(--swell-length, -160px)); }
}

@keyframes port-boat-in {
  from { transform: translate(var(--boat-from), 216px); }
  to { transform: translate(var(--boat-at), 216px); }
}

@keyframes port-boat-rock {
  0%,
  100% { transform: rotate(-1.4deg) translateY(0); }
  50% { transform: rotate(1.6deg) translateY(2px); }
}

@keyframes port-bottle {
  0% { opacity: 0; transform: translate(762px, 186px) rotate(-70deg); }
  6% { opacity: 1; }
  22% { transform: translate(812px, 158px) rotate(20deg); }
  40% { transform: translate(852px, 238px) rotate(96deg); }
  52% { transform: translate(868px, 230px) rotate(-30deg); }
  100% { opacity: 1; transform: translate(1010px, 226px) rotate(-16deg); }
}

@media (prefers-reduced-motion: reduce) {
  .port__swell,
  .port__boat,
  .port__boat-rock,
  .port__bottle,
  .port__beam {
    animation: none !important;
  }
}

html.reduce-motion .port__swell,
html.reduce-motion .port__boat,
html.reduce-motion .port__boat-rock,
html.reduce-motion .port__bottle,
html.reduce-motion .port__beam {
  animation: none !important;
}
</style>
