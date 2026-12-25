<script setup lang="ts">
import type { CvLink } from '~/composables/content/useCv'

// E2E fixture for the list of the other CVs (#247), built only when E2E_FIXTURES=true: never in production. The real
// site offers no CV for now (decision 88), so these made-up links stand in for the printed files.
const links: CvLink[] = (['site-full', 'ats-one-page', 'ats-full'] as const).map((kind, index) => ({
  id: `${kind}-fr`, kind, style: index ? 'ats' : 'site', file: `/e2e/${kind}.pdf`, fileName: `${kind}.pdf`, details: index === 1 ? 'PDF, 43 Ko' : 'PDF, 3 pages, 104 Ko',
}))
</script>

<template>
  <main
    id="content"
    tabindex="-1"
    class="e2e-cv"
  >
    <UButton
      to="/"
      variant="outline"
      color="neutral"
      label="Avant"
    />
    <CvFormats :links="links" />
  </main>
</template>

<style scoped>
.e2e-cv { display: flex; align-items: flex-start; gap: 0.5rem; min-height: 100vh; padding: 2.5rem 2rem; background: var(--site-sky, var(--ui-bg)); }
</style>
