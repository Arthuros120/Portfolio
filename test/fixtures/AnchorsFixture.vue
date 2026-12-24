<script setup lang="ts">
// E2E fixture for anchor navigation (#20), built only when E2E_FIXTURES=true: never in production.
const ids = ['path', 'projects', 'skills', 'about', 'recommendations', 'posts', 'contact']
</script>

<template>
  <main
    id="content"
    tabindex="-1"
  >
    <div style="height: 100vh" />
    <section
      v-for="(id, i) in ids"
      :id="id"
      :key="id"
      style="min-height: 120vh"
    >
      <SectionWave :step="Math.min(i, 5) as 0" />
      <h2>Section {{ id }}</h2>
    </section>
  </main>
</template>
