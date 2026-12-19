<script setup lang="ts">
// The contact port (Spec 09, mockup `.port`): the port still to be built, drawn in dashes, where the boat moors at the
// end of the page. Decorative: hidden from assistive technology. The boat is moored without JavaScript and with
// reduced motion; after the travel to the contact it sails in (`arriving`), and a bottle leaves when the visitor writes.
defineProps<{
  /** Moored, gone (the travel is on its way) or sailing in. */
  boat: 'moored' | 'away' | 'arriving'
  /** Whether the message in a bottle has left. */
  sent: boolean
}>()
</script>

<template>
  <div
    class="port"
    :class="{ 'port--away': boat === 'away', 'port--arriving': boat === 'arriving', 'port--sent': sent }"
    aria-hidden="true"
  >
    <svg
      class="port__picture"
      focusable="false"
      viewBox="0 0 1280 280"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
    >
      <defs><linearGradient
        id="pg-sky"
        x1="0"
        y1="0"
        x2="0"
        y2="1"
      ><stop
        offset="0"
        class="port__sky-top"
      /><stop
        offset="1"
        class="port__sky-low"
      /></linearGradient></defs>
      <rect
        width="1280"
        height="280"
        fill="url(#pg-sky)"
      />
      <circle
        class="port__halo"
        cx="236"
        cy="78"
        r="64"
      /><circle
        class="port__halo port__halo--inner"
        cx="236"
        cy="78"
        r="45"
      /><circle
        class="port__sun"
        cx="236"
        cy="78"
        r="30"
      />
      <path
        class="port__cloud"
        d="M96 118a20 20 0 0 1 37-10 17 17 0 0 1 29 12 14 14 0 0 1-3 28H100a16 16 0 0 1-4-30z"
      />
      <path
        class="port__cloud"
        d="M520 62a16 16 0 0 1 30-8 14 14 0 0 1 24 10 11 11 0 0 1-2 22h-48a13 13 0 0 1-4-24z"
      />
      <path
        class="port__cloud"
        d="M930 96a14 14 0 0 1 26-7 12 12 0 0 1 20 9 10 10 0 0 1-2 20h-42a11 11 0 0 1-2-22z"
      />
      <path
        class="port__gull"
        d="M610 74q7-8 13 0q6-8 13 0M664 98q5-6 10 0q5-6 10 0M388 132q5-6 10 0q5-6 10 0"
      />
      <path
        class="port__coast"
        d="M760 200C830 170 900 166 980 180C1060 160 1150 164 1280 178V200Z"
      /><clipPath id="pg-c1"><path d="M760 200C830 170 900 166 980 180C1060 160 1150 164 1280 178V200Z" /></clipPath><path
        class="port__hatch"
        clip-path="url(#pg-c1)"
        d="M820 200L840 166M825 200L845 166M830 200L850 166M835 200L855 166M840 200L860 166M845 200L865 166M850 200L870 166M855 200L875 166M860 200L880 166M865 200L885 166M870 200L890 166M875 200L895 166M880 200L900 166M885 200L905 166M890 200L910 166M895 200L915 166M900 200L920 166M905 200L925 166M910 200L930 166M915 200L935 166M920 200L940 166M925 200L945 166M930 200L950 166M935 200L955 166M940 200L960 166M945 200L965 166M950 200L970 166M955 200L975 166M960 200L980 166M965 200L985 166M970 200L990 166M1075 200L1099 160M1080 200L1104 160M1085 200L1109 160M1090 200L1114 160M1095 200L1119 160M1100 200L1124 160M1105 200L1129 160M1110 200L1134 160M1115 200L1139 160M1120 200L1144 160M1125 200L1149 160M1130 200L1154 160M1135 200L1159 160M1140 200L1164 160M1145 200L1169 160M1150 200L1174 160M1155 200L1179 160M1160 200L1184 160M1165 200L1189 160M1170 200L1194 160M1175 200L1199 160M1180 200L1204 160M1185 200L1209 160M1190 200L1214 160M1195 200L1219 160M1200 200L1224 160M1205 200L1229 160M1210 200L1234 160M1215 200L1239 160M1220 200L1244 160M1225 200L1249 160M1230 200L1254 160M1235 200L1259 160M1240 200L1264 160M1245 200L1269 160M1250 200L1274 160M1255 200L1279 160M1260 200L1284 160M1265 200L1289 160M1270 200L1294 160M1275 200L1299 160"
      /><linearGradient
        id="pg-hz"
        x1="0"
        y1="0"
        x2="0"
        y2="1"
      ><stop
        offset="0"
        class="port__haze-top"
      /><stop
        offset="1"
        class="port__haze-low"
      /></linearGradient><rect
        x="0"
        y="150"
        width="1280"
        height="50"
        fill="url(#pg-hz)"
      />
      <g class="port__swell port__swell--far"><path
        class="port__sea-far"
        d="M-160 196 q40 -12 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 V280 H-160 Z"
      /><path
        class="port__foam"
        d="M-112.0 193.8Q-99.2 194.6 -86.4 197.8M48.0 193.8Q60.8 194.6 73.6 197.8M12.8 196.4L27.2 194.2M208.0 193.8Q220.8 194.6 233.6 197.8M368.0 193.8Q380.8 194.6 393.6 197.8M528.0 193.8Q540.8 194.6 553.6 197.8M492.8 196.4L507.2 194.2M688.0 193.8Q700.8 194.6 713.6 197.8M848.0 193.8Q860.8 194.6 873.6 197.8M1008.0 193.8Q1020.8 194.6 1033.6 197.8M972.8 196.4L987.2 194.2M1168.0 193.8Q1180.8 194.6 1193.6 197.8M1328.0 193.8Q1340.8 194.6 1353.6 197.8M1488.0 193.8Q1500.8 194.6 1513.6 197.8M1452.8 196.4L1467.2 194.2"
      /></g>
      <g transform="translate(1158 202)"><path
        class="port__rock"
        d="M-58 0C-50 -14 -28 -22 0 -22C28 -22 50 -14 58 0Z"
      /><clipPath id="pg-c2"><path d="M-58 0C-50 -14 -28 -22 0 -22C28 -22 50 -14 58 0Z" /></clipPath><path
        class="port__hatch"
        clip-path="url(#pg-c2)"
        d="M6 0L19 -22M11 0L24 -22M16 0L29 -22M21 0L34 -22M26 0L39 -22M31 0L44 -22M36 0L49 -22M41 0L54 -22M46 0L59 -22M51 0L64 -22M56 0L69 -22"
      /><path
        class="port__beam"
        d="M0 -116L-300 -160V-74Z"
      /><path
        class="port__lighthouse"
        d="M-13 -22L-9 -104L9 -104L13 -22Z"
      /><path
        class="port__lighthouse-band"
        d="M-11.7 -50L-10.5 -76L10.5 -76L11.7 -50Z"
      /><rect
        class="port__lighthouse-cap"
        x="-13"
        y="-108"
        width="26"
        height="4.5"
        rx="1"
      /><rect
        class="port__lamp"
        x="-7"
        y="-122"
        width="14"
        height="14"
      /><path
        class="port__lighthouse-cap"
        d="M-10.5 -122L0 -134L10.5 -122Z"
      /><path
        class="port__lighthouse-cap"
        d="M-3.6 -22L-3.6 -32A3.6 3.6 0 0 1 3.6 -32L3.6 -22Z"
      /></g>
      <g
        class="port__ghost"
        transform="translate(846 204)"
      ><path d="M12 -22V22M62 -22V22M112 -22V22M162 -22V22M212 -22V22" /><rect
        x="0"
        y="-32"
        width="226"
        height="10"
      /><rect
        x="20"
        y="-41"
        width="8"
        height="9"
      /><rect
        x="196"
        y="-41"
        width="8"
        height="9"
      /><g transform="translate(150 -32) scale(1.75)"><path
        class="port__ghost-solid"
        d="M-1.9 0V-6.4M1.9 0V-6.4"
      /><path d="M-5.1 -6.4L-4.3 -18.2Q-4 -21.6 0 -21.6Q4 -21.6 4.3 -18.2L5.1 -6.4Z" /><circle
        class="port__ghost-solid"
        cx="0"
        cy="-26"
        r="4.2"
      /></g></g>
      <g class="port__swell port__swell--middle"><path
        class="port__sea-middle"
        d="M-120 208 q30 -11 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V280 H-120 Z"
      /><path
        class="port__foam"
        d="M-84.0 207.1Q-74.4 207.8 -64.8 210.8M36.0 207.1Q45.6 207.8 55.2 210.8M9.6 209.4L20.4 207.5M156.0 207.1Q165.6 207.8 175.2 210.8M276.0 207.1Q285.6 207.8 295.2 210.8M396.0 207.1Q405.6 207.8 415.2 210.8M369.6 209.4L380.4 207.5M516.0 207.1Q525.6 207.8 535.2 210.8M636.0 207.1Q645.6 207.8 655.2 210.8M756.0 207.1Q765.6 207.8 775.2 210.8M729.6 209.4L740.4 207.5M876.0 207.1Q885.6 207.8 895.2 210.8M996.0 207.1Q1005.6 207.8 1015.2 210.8M1116.0 207.1Q1125.6 207.8 1135.2 210.8M1089.6 209.4L1100.4 207.5M1236.0 207.1Q1245.6 207.8 1255.2 210.8M1356.0 207.1Q1365.6 207.8 1375.2 210.8M1476.0 207.1Q1485.6 207.8 1495.2 210.8M1449.6 209.4L1460.4 207.5"
      /></g>
      <g class="port__bottle"><svg
        x="-36"
        y="-16"
        width="88"
        height="33"
        viewBox="-13 -6 32 12"
      ><path
        class="bottle__glass"
        d="M-9 -4 L3.5 -4 C6 -4 7 -1.7 9.5 -1.7 L13.5 -1.7 L13.5 1.7 L9.5 1.7 C7 1.7 6 4 3.5 4 L-9 4 C-10.4 4 -11 3.2 -11 2 L-11 -2 C-11 -3.2 -10.4 -4 -9 -4 Z"
      /><rect
        class="bottle__paper"
        x="-6"
        y="-2.3"
        width="9.4"
        height="4.6"
        rx="1.2"
      /><rect
        class="bottle__ribbon"
        x="-2.2"
        y="-2.3"
        width="1.6"
        height="4.6"
      /><rect
        class="bottle__cork"
        x="13.1"
        y="-1.5"
        width="3.3"
        height="3"
        rx=".8"
      /></svg></g>
      <g class="port__boat"><g class="port__boat-rock"><SceneBoat
        x="-52"
        y="-125"
        width="103"
        height="136"
      /></g></g>
      <g class="port__swell port__swell--near"><path
        class="port__sea-near"
        d="M-100 226 q25 -9 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V280 H-100 Z"
      /><path
        class="port__foam"
        d="M-70.0 226.9Q-62.0 227.5 -54.0 229.9M30.0 226.9Q38.0 227.5 46.0 229.9M8.0 228.8L17.0 227.2M130.0 226.9Q138.0 227.5 146.0 229.9M230.0 226.9Q238.0 227.5 246.0 229.9M330.0 226.9Q338.0 227.5 346.0 229.9M308.0 228.8L317.0 227.2M430.0 226.9Q438.0 227.5 446.0 229.9M530.0 226.9Q538.0 227.5 546.0 229.9M630.0 226.9Q638.0 227.5 646.0 229.9M608.0 228.8L617.0 227.2M730.0 226.9Q738.0 227.5 746.0 229.9M830.0 226.9Q838.0 227.5 846.0 229.9M930.0 226.9Q938.0 227.5 946.0 229.9M908.0 228.8L917.0 227.2M1030.0 226.9Q1038.0 227.5 1046.0 229.9M1130.0 226.9Q1138.0 227.5 1146.0 229.9M1230.0 226.9Q1238.0 227.5 1246.0 229.9M1208.0 228.8L1217.0 227.2M1330.0 226.9Q1338.0 227.5 1346.0 229.9M1430.0 226.9Q1438.0 227.5 1446.0 229.9"
      /></g>
    </svg>
  </div>
</template>

<style lang="scss" scoped>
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

:global(html.reduce-motion) .port__swell,
:global(html.reduce-motion) .port__boat,
:global(html.reduce-motion) .port__boat-rock,
:global(html.reduce-motion) .port__bottle,
:global(html.reduce-motion) .port__beam {
  animation: none !important;
}
</style>
