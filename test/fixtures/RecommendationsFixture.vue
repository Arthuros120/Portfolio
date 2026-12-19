<script setup lang="ts">
import type { Step } from '#shared/content/path'

// E2E fixture for the recommendations section (#36), built only when E2E_FIXTURES=true: never in production. Its
// people and words are fakes for the test; real recommendations wait for their authors' consent (Spec 20).
const consent = '2026-12-18'
const path = [
  {
    id: 'fixture-job', kind: 'job', title: { fr: 'Emploi de test', en: 'Test job' }, short: { fr: 'Emploi', en: 'Job' },
    start: '2020-01', end: '2021-01', it: true, highlight: false, hidden: false,
    recommendations: [
      { quote: { fr: 'Première citation de test.' }, author: 'Auteur Un', role: { fr: 'Rôle un', en: 'Role one' }, consent },
      { author: 'Auteur Deux', role: { fr: 'Rôle deux', en: 'Role two' }, letter: 'on-request', consent },
    ],
  },
  {
    id: 'fixture-buoy', kind: 'student-job', title: { fr: 'Job de test', en: 'Test student job' }, start: '2021-02',
    end: '2021-06', it: false, highlight: false, hidden: false,
    recommendations: [{ quote: { en: 'An English quote.' }, role: { fr: 'Responsable de rayon', en: 'Department manager' }, consent }],
  },
] as Step[]
</script>

<template>
  <main
    id="content"
    tabindex="-1"
  >
    <section
      id="recommendations"
      aria-labelledby="recommendations-title"
    >
      <RecommendationsSection :path="path" />
    </section>
  </main>
</template>
