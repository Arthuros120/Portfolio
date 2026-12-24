<script setup lang="ts">
import type { Step } from '#shared/content/path'
import { orderedSteps } from '#shared/content/steps'
import { toMapEntries, toSceneStops } from '~/scene/model/stops'

// E2E fixture for the recommendation bubbles (#30), built only when E2E_FIXTURES=true: never in production. Its people
// and words are fakes for the test; real recommendations wait for their authors' consent (Spec 20).
const { t } = useI18n()
const consent = '2026-12-18'
const path = [
  {
    id: 'fixture-job', kind: 'job', title: { fr: 'Emploi de test', en: 'Test job' }, start: '2020-01', end: '2021-01',
    it: true, highlight: false, hidden: false,
    recommendations: [
      { quote: { fr: 'Première citation de test.' }, author: 'Auteur Un', role: { fr: 'Rôle un', en: 'Role one' }, consent },
      { author: 'Auteur Deux', role: { fr: 'Rôle deux', en: 'Role two' }, letter: 'on-request', consent },
    ],
  },
  {
    id: 'fixture-buoy', kind: 'student-job', title: { fr: 'Job de test', en: 'Test student job' }, start: '2021-02', end: '2021-06',
    it: false, highlight: false, hidden: false,
    recommendations: [{ quote: { fr: 'Citation à la bouée.' }, author: 'Auteur Trois', role: { fr: 'Rôle trois', en: 'Role three' }, consent }],
  },
] as Step[]
const stops = toSceneStops(path, { locale: 'fr', today: t('scene.today') })
const entries = toMapEntries(path, { locale: 'fr', start: t('scene.start'), call: t('scene.call') })
</script>

<template>
  <main
    id="content"
    tabindex="-1"
  >
    <PathScene
      :stops="stops"
      :entries="entries"
      :steps="orderedSteps(path)"
      :path="path"
    >
      <h1>Fixture</h1>
    </PathScene>
  </main>
</template>
