<script setup lang="ts">
// E2E fixture for the modal system (#21), built only when E2E_FIXTURES=true: never in production.
const { open } = useDetailModal('project')
</script>

<template>
  <main id="content">
    <div style="height: 150vh" />
    <UButton
      label="Open demo"
      @click="open('demo')"
    />
    <div style="height: 150vh" />
    <DetailModal
      name="project"
      title="Demo project"
      kicker="Projet"
    >
      <p
        v-for="n in 40"
        :key="n"
      >
        Line {{ n }}
      </p>
    </DetailModal>
  </main>
</template>
