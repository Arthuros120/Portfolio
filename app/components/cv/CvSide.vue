<script setup lang="ts">
import { blocksOf, headingOf, type CvBlock } from '#shared/cv/blocks'
import type { CvDocument } from '#shared/cv/buildCv'
import { cvWords } from '#shared/cv/words'
import { siteLinkFrom } from '#shared/visitOrigins'

// The side column of the first sheet, in the style of the site: how to reach Arthur, his tools, languages, interests.
const props = defineProps<{
  document: CvDocument
  /** The families of tools the column has room for. */
  skills: CvBlock[]
}>()
const words = computed(() => cvWords(props.document.locale))
const sections = computed(() => [
  { id: 'skills' as const, blocks: props.skills },
  ...(['languages', 'interests'] as const).map(id => ({ id, blocks: blocksOf(props.document, id) })),
])
/** The addresses as they are read, each a real link. */
const addresses = computed(() => {
  const { email, site, linkedin, github } = props.document.contact
  return [`mailto:${email}`, site, linkedin, github].filter(address => address !== null)
    .map(address => ({ href: address === site ? siteLinkFrom('cv') : address, label: address.replace(/^mailto:|^https:\/\/(www\.)?/, '') }))
})
</script>

<template>
  <aside class="cv-side">
    <CvSection
      look="site"
      :title="words.headings.contact"
    >
      <p>{{ document.location }}</p>
      <p
        v-for="address in addresses"
        :key="address.href"
      >
        <a :href="address.href">{{ address.label }}</a>
      </p>
      <p class="cv-available">
        {{ document.availability }}
      </p>
    </CvSection>
    <CvSection
      v-for="section in sections"
      :key="section.id"
      look="site"
      :title="headingOf(document, section.id)"
    >
      <CvBlock
        v-for="block in section.blocks"
        :key="block.id"
        look="site"
        :block="block"
        :words="words"
      />
    </CvSection>
  </aside>
</template>
