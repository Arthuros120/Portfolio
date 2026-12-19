<script setup lang="ts">
import { orderedSteps } from '#shared/content/steps'
import { toMapEntries, toSceneStops } from '~/scene/stops'
import StepList from '~/components/StepList.vue'
import ProjectGrid from '~/components/ProjectGrid.vue'
import SkillsSection from '~/components/SkillsSection.vue'
import AboutSection from '~/components/AboutSection.vue'
import RecommendationsSection from '~/components/RecommendationsSection.vue'

// Below the scene: hydrated after the scene, in a task of its own (issue 102).
const IdleStepList = hydrateWhenIdle(StepList)
const IdleProjectGrid = hydrateWhenIdle(ProjectGrid)
// Nothing to do there before a pointer or the focus reaches it: hydrated at first use only (issue 34).
const IdleSkillsSection = hydrateWhenUsed(SkillsSection)
const IdleAboutSection = hydrateWhenUsed(AboutSection)
const IdleRecommendationsSection = hydrateWhenUsed(RecommendationsSection)

const { locale, t } = useI18n()
const lang = computed(() => locale.value as 'fr' | 'en')
const { data: profile } = await useContentData('profile')
const { data: path } = await useContentData('path')
const { data: cv } = await useContentData('cv')
const { data: projects } = await useContentData('projects')
const { data: skills } = await useContentData('skills')
const { data: interests } = await useContentData('interests')
const { data: social } = await useContentData('social')
const stops = computed(() => toSceneStops(path.value?.path ?? [], { locale: lang.value, today: t('scene.today') }))
// The scene's stop, so the step list shows where the boat is (Spec 04: boat, mini-map and list stay in sync).
const position = ref(0)
const visibleSteps = computed(() => orderedSteps(path.value?.path ?? []))
// No recommendation, no section (Spec 20).
const spoken = computed(() => visibleSteps.value.some(step => step.recommendations?.length))
// The step details load with their first opening, never with the page (Spec 18 budgets), and stay for Back.
const { id: openStep } = useDetailModal('step')
const { id: openProject } = useDetailModal('project')
const detailsWanted = ref(false)
const projectWanted = ref(false)
watchEffect(() => {
  if (openStep.value) detailsWanted.value = true
  if (openProject.value) projectWanted.value = true
})
const entries = computed(() => toMapEntries(path.value?.path ?? [], { locale: lang.value, start: t('scene.start'), call: t('scene.call') }))
useSeoMeta({ title: () => profile.value?.name, description: () => profile.value?.summary[lang.value] })
</script>

<template>
  <main
    v-if="profile"
    id="content"
    tabindex="-1"
  >
    <section
      id="path"
      :aria-label="t('nav.path')"
    >
      <!-- The identity layer of the departure port (Spec 03); the sail control is the scene's own. -->
      <PathScene
        :stops="stops"
        :entries="entries"
        :steps="visibleSteps"
        :path="path?.path ?? []"
        @status="status => position = status.position"
      >
        <p class="hero-role">
          {{ t('hero.roleIn', { role: profile.role[lang], city: profile.location[lang] }) }}
        </p>
        <h1 class="hero-name">
          {{ profile.name }}
        </h1>
        <p class="hero-sentence">
          {{ profile.summary[lang] }}
        </p>
        <!-- Anchors of this page: a prefetch would only fetch its own payload again, one request over budget (Spec 18). -->
        <p class="hero-actions">
          <UButton
            to="#projects"
            :prefetch="false"
            variant="outline"
            :label="t('hero.projects')"
          />
          <UButton
            to="#contact"
            :prefetch="false"
            variant="outline"
            :label="t('hero.contact')"
          />
          <UButton
            v-if="cv"
            :to="cv[lang].file"
            external
            variant="outline"
            :aria-label="t('hero.cvLabel')"
            :label="t('hero.cv')"
          />
        </p>
      </PathScene>
      <IdleStepList
        :path="path?.path ?? []"
        :position="position"
      />
    </section>
    <section
      id="projects"
      class="page-band"
      aria-labelledby="projects-title"
    >
      <IdleProjectGrid :projects="projects?.projects ?? []" />
    </section>
    <section
      id="skills"
      aria-labelledby="skills-title"
    >
      <IdleSkillsSection
        :skills="skills?.skills ?? []"
        :projects="projects?.projects ?? []"
      />
    </section>
    <section
      id="about"
      class="page-band"
      aria-labelledby="about-title"
    >
      <IdleAboutSection
        :interests="interests"
        :instagram="social?.instagram ?? undefined"
      />
    </section>
    <section
      v-if="spoken"
      id="recommendations"
      aria-labelledby="recommendations-title"
    >
      <IdleRecommendationsSection :path="path?.path ?? []" />
    </section>
    <LazyStepModal
      v-if="detailsWanted"
      :path="path?.path ?? []"
    />
    <LazyProjectModal
      v-if="projectWanted"
      :projects="projects?.projects ?? []"
      :path="path?.path ?? []"
    />
  </main>
</template>

<style lang="scss" scoped>
// A section on the pale sea between sections (mockup `.bd-wash`).
.page-band {
  background: var(--site-wash);
}

// The sections far below the scene are not laid out or painted before they near the screen: less work during the load
// (Spec 18 TBT budget). The browser keeps their last size, so anchors and the scroll do not jump.
#skills,
#about,
#recommendations {
  content-visibility: auto;
  contain-intrinsic-size: auto 60rem;
}

// Identity layer of the mockup (`.idk`, `.idn`, Spec 03).
.hero-role {
  margin: 0 0 0.4rem;
  color: var(--ui-primary);
}

.hero-name {
  margin: 0 0 0.65rem;
  color: var(--ui-text-highlighted);
  font-size: clamp(2.125rem, 11vw, 3.25rem);
  line-height: 1.05;

  @media (min-width: 75rem) {
    font-size: clamp(3rem, 4.6vw, 4rem);
  }
}

.hero-sentence {
  max-width: 30rem;
  margin: 0 0 1rem;
  line-height: 1.5;
  text-wrap: pretty;

  @media (min-width: 75rem) {
    font-size: 1.125rem;
    line-height: 1.55;
  }
}

// CTAs wrap and stay 44 px high (Spec 03).
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0;

  :deep(a) {
    min-height: 2.75rem;
  }
}
</style>
