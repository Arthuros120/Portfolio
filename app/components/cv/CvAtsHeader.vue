<script setup lang="ts">
import type { CvContact } from '#shared/cv/buildCv'
import { siteLinkFrom } from '#shared/visitOrigins'

// The top of the plain style: the name, the role and the contact on lines of text, the addresses in full, because the
// software that reads a CV may drop the link behind a word (Spec 23).
const { contact } = defineProps<{
  name: string
  role: string
  location: string
  country: string
  contact: CvContact
}>()
const addresses = computed(() => [contact.site, contact.linkedin].filter(address => address !== null))
</script>

<template>
  <header>
    <h1>{{ name }}</h1>
    <p><b>{{ role }}</b></p>
    <p>{{ location }}, {{ country }} · <a :href="`mailto:${contact.email}`">{{ contact.email }}</a></p>
    <p>
      <template
        v-for="(address, index) in addresses"
        :key="address"
      >
        {{ index ? ' · ' : '' }}<a :href="address === contact.site ? siteLinkFrom('cv') : address">{{ address }}</a>
      </template>
    </p>
    <p v-if="contact.github">
      <a :href="contact.github">{{ contact.github }}</a>
    </p>
  </header>
</template>
