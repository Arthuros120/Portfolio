<script setup lang="ts">
// An empty list (mockup V2 board AdminVide): the boat at its dock before the first entry, a plain icon when a search
// finds nothing. The slot takes one button at most.
defineProps<{
  title: string
  text: string
  /** The list has entries, but none matches the search or the filter. */
  search?: boolean
}>()
</script>

<template>
  <AdminBlock
    :title="title"
    :text="text"
    :icon="search ? 'search' : undefined"
  >
    <template
      v-if="$slots.default"
      #default
    >
      <slot />
    </template>
  </AdminBlock>
</template>
