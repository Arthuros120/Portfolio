<script setup lang="ts">
import type { CvBlock } from '#shared/cv/blocks'
import type { CvStyle } from '#shared/cv/files'
import { inLine, type CvWords } from '#shared/cv/words'

// One block of a CV, never split between two sheets: a step, a project, the skills… in one of the two styles.
defineProps<{
  look: CvStyle
  block: CvBlock
  words: CvWords
}>()
</script>

<template>
  <template v-if="block.kind === 'entry'">
    <p
      v-if="block.entry.brief && look === 'site'"
      class="cv-line"
    >
      <span><b>{{ block.entry.title }}</b>{{ block.entry.place && ` · ${block.entry.place}` }}</span>
      <span>{{ block.entry.dates }}</span>
    </p>
    <p v-else-if="block.entry.brief">
      <b>{{ block.entry.title }}</b>{{ block.entry.place && `, ${block.entry.place}` }} | {{ block.entry.dates }}
    </p>
    <div
      v-else
      class="cv-entry"
    >
      <h3>
        {{ block.entry.title }}<span
          v-if="block.entry.current && look === 'site'"
          class="cv-now"
        >{{ words.current }}</span>
      </h3>
      <p
        v-if="look === 'site'"
        class="cv-where"
      >
        <b>{{ block.entry.place }}</b><span>{{ block.entry.dates }}</span>
      </p>
      <p v-else>
        {{ block.entry.place }} | {{ block.entry.dates }}
      </p>
      <p
        v-for="paragraph in block.entry.paragraphs"
        :key="paragraph"
      >
        {{ paragraph }}
      </p>
      <ul v-if="block.entry.bullets.length">
        <li
          v-for="bullet in block.entry.bullets"
          :key="bullet"
        >
          {{ bullet }}
        </li>
      </ul>
      <CvKeywords
        :look="look"
        :keywords="block.entry.keywords"
        :label="words.keywords + words.colon"
      />
    </div>
  </template>

  <CvKeywords
    v-else-if="block.kind === 'keywords'"
    :look="look"
    :keywords="block.keywords"
    :label="words.keywords + words.colon"
  />

  <template v-else-if="block.kind === 'project'">
    <div
      v-if="block.project.summary"
      class="cv-entry"
    >
      <h3>{{ block.project.title }}</h3>
      <template v-if="look === 'site'">
        <p class="cv-where">
          <b>{{ block.project.kind }}</b>
        </p>
        <p>{{ block.project.summary }}</p>
        <p class="cv-muted">
          {{ block.project.stack.join(', ') }}
        </p>
      </template>
      <template v-else>
        <p>{{ block.project.kind }}{{ words.colon }} {{ block.project.stack.join(', ') }}</p>
        <p>{{ block.project.summary }}</p>
      </template>
    </div>
    <p
      v-else-if="look === 'site'"
      class="cv-project"
    >
      <b>{{ block.project.title }}</b> · {{ block.project.kind }} · <span class="cv-muted">{{ block.project.stack.join(', ') }}</span>
    </p>
    <p v-else>
      <b>{{ block.project.title }}</b>, {{ inLine(block.project.kind) }}{{ words.colon }} {{ block.project.stack.join(', ') }}
    </p>
  </template>

  <p
    v-else-if="block.kind === 'family'"
    class="cv-family"
  >
    <template v-if="look === 'site'">
      <b>{{ block.family.label }}</b>{{ block.family.tools.join(', ') }}
    </template>
    <template v-else>
      <b>{{ block.family.label }}{{ words.colon }}</b> {{ block.family.tools.join(', ') }}
    </template>
  </p>

  <p
    v-else
    :class="block.note && 'cv-note'"
  >
    {{ block.text }}
  </p>
</template>
