<script setup lang="ts">
import { HULL_SHAPES } from '~/scene/draw/shared/hull-shapes'

// The still scene (Spec 24): the port and the moored boat, in the first HTML, until the engine draws the real ones at
// the same place; it stays when the engine cannot start. Everything but the boat is painted by the style sheet, so it
// costs few nodes and no request.

/** The boat's shapes that share the colour of its hull: mast, boom, cabin and hull. */
const DARK_SHAPES = `M3.5 -137h2.6v127h-2.6zM4.5 -44.3L-45.5 -42.2v2.2L4.5 -42.1z${HULL_SHAPES.cabin}${HULL_SHAPES.hull}`
/** The main sail and the pennant. */
const BLUE_SHAPES = `${HULL_SHAPES.mainSail}M6.1 -137V-146Q13 -147 21 -142.5Q13 -141 6.1 -139z`
/**
 * A line of 60 crests, wide enough for any screen, that each row stretches to its own waves. Drawn in the page: as the
 * image of a mask, it changed how Chromium measures the bold texts of the whole page on a high-density screen.
 */
const CRESTS = `M0 21v-1${'c22 0 34-20 50-20s28 20 50 20'.repeat(60)}v1z`
</script>

<template>
  <div
    class="scene-still"
    aria-busy="true"
  >
    <i class="scene-still__row scene-still__row--1">
      <svg
        viewBox="0 0 6000 21"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          id="still-crests"
          :d="CRESTS"
        />
      </svg>
    </i>
    <i class="scene-still__row scene-still__row--2">
      <svg
        viewBox="0 0 6000 21"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <use href="#still-crests" />
      </svg>
    </i>
    <i class="scene-still__pier" />
    <svg
      class="scene-still__boat"
      viewBox="-55 -150 115 165"
      aria-hidden="true"
    >
      <path
        fill="var(--sail)"
        :d="BLUE_SHAPES"
      />
      <path
        fill="var(--jib)"
        :d="HULL_SHAPES.jib"
      />
      <path :d="DARK_SHAPES" />
      <path
        fill="var(--window)"
        d="M-8 -18.1a2.5 2.5 0 0 1 0 -5H11a2.5 2.5 0 0 1 0 5z"
      />
    </svg>
    <i class="scene-still__row scene-still__row--3">
      <svg
        viewBox="0 0 6000 21"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <use href="#still-crests" />
      </svg>
    </i>
    <i class="scene-still__row scene-still__row--4">
      <svg
        viewBox="0 0 6000 21"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <use href="#still-crests" />
      </svg>
    </i>
    <i class="scene-still__row scene-still__row--5">
      <svg
        viewBox="0 0 6000 21"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <use href="#still-crests" />
      </svg>
    </i>
  </div>
</template>

<style lang="scss" scoped src="./SceneStill.scss"></style>
