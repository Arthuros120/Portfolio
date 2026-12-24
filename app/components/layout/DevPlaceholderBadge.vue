<script setup lang="ts">
import placeholders from '#content-placeholders'
</script>

<template>
  <UBadge
    v-if="placeholders.length"
    :title="placeholders.join('\n')"
    color="warning"
    variant="solid"
    class="fixed bottom-2 left-2 z-50"
  >
    {{ placeholders.length }} placeholders
  </UBadge>
</template>
