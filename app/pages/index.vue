<script setup lang="ts">
import { orderedSteps } from '#shared/content/steps'
import { homeGraph } from '#shared/content/jsonLd'
import { toMapEntries, toSceneStops } from '~/scene/model/stops'
import StepList from '~/components/steps/StepList.vue'
import ProjectGrid from '~/components/projects/ProjectGrid.vue'
import SkillsSection from '~/components/skills/SkillsSection.vue'
import ContactSection from '~/components/contact/ContactSection.vue'

// Below the scene: hydrated after the scene, in a task of its own (issue 102).
const IdleStepList = hydrateWhenIdle(StepList)
const IdleProjectGrid = hydrateWhenIdle(ProjectGrid)
// Nothing to do there before a pointer or the focus reaches it: hydrated at first use only (issue 34). The about
// section is a lazy component of Nuxt besides: its code (the carousel) loads at that first use, not with the page
// (Spec 18 JavaScript budget, decision 64). So are the recommendations and the posts, absent as long as they are empty.
// One array for good: a new one at each render counts as an update, and Vue then drops the server's HTML of the section,
// which stays empty until its code arrives (the page jumped, issue 231).
const USE: (keyof HTMLElementEventMap)[] = ['pointerenter', 'pointerdown', 'click', 'focusin', 'keydown']
// Hydrated as it nears the screen, so its marks load before the visitor gets there (decision 76). Its code comes with
// the page: apart, it took three requests (EcoIndex, issue 231).
const NearSkillsSection = hydrateWhenNear(SkillsSection)
// The travel to the contact moves its boat on the page itself, so the section waits for its first use too.
const IdleContactSection = hydrateWhenUsed(ContactSection)

const { t } = useI18n()
const lang = useLang()
const { data: profile } = await useContentData('profile')
const { data: path } = await useContentData('path')
await useCvOffer()
const cvLink = useCv()
const { data: projects } = await useContentData('projects')
const { data: skills } = await useContentData('skills')
const { data: interests } = await useContentData('interests')
const { data: social } = await useContentData('social')
const { data: posts } = await useContentData('posts')
const { data: availability } = await useContentData('availability')
const availabilityLine = useAvailabilityLine(availability)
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
const awayFromScene = useAwayFromScene()
const entries = computed(() => toMapEntries(path.value?.path ?? [], { locale: lang.value, start: t('scene.start'), call: t('scene.call') }))
usePageSeo(useHomeView({ profile, projects: () => projects.value?.projects, steps: visibleSteps }))
const profiles = computed(() => [social.value?.github, social.value?.linkedin, social.value?.instagram].filter(href => href != null))
useHead(() => ({ link: profiles.value.map(href => ({ rel: 'me', href })) }))
const { data: contact } = await useContentData('contact')
const { data: legal } = await useContentData('legal')
// The page's JSON-LD, read from the content files (Specs 06, 15); rendered once at build, no client code.
useSchemaOrg(computed(() => profile.value && contact.value && social.value && legal.value && path.value && projects.value && skills.value
  ? homeGraph({ profile: profile.value, contact: contact.value, social: social.value, legal: legal.value, path: path.value, projects: projects.value, skills: skills.value }, lang.value)
  : []))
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
        <div class="hero-actions">
          <UButton
            to="#projects"
            :prefetch="false"
            variant="outline"
            color="neutral"
          >
            {{ t('hero.projects') }}
          </UButton>
          <UButton
            to="#contact"
            :prefetch="false"
            variant="outline"
            color="neutral"
          >
            {{ t('hero.contact') }}
          </UButton>
          <UButton
            v-if="cvLink"
            :to="cvLink.file"
            external
            :download="cvLink.fileName"
            variant="outline"
            color="neutral"
            icon="i-lucide-download"
          >
            {{ t('hero.cv') }} <span class="hero-cv-details">({{ cvLink.details }})</span>
          </UButton>
          <LazyCvFormats
            v-if="cvLink"
            :links="cvLink.others"
          />
        </div>
        <p
          v-if="availabilityLine"
          class="hero-availability"
        >
          {{ availabilityLine }}
        </p>
      </PathScene>
      <IdleStepList
        :path="path?.path ?? []"
        :position="position"
      />
    </section>
    <section
      id="projects"
      class="page-section page-band"
      aria-labelledby="projects-title"
    >
      <IdleProjectGrid :projects="projects?.projects ?? []" />
    </section>
    <section
      id="skills"
      class="page-section"
      aria-labelledby="skills-title"
    >
      <NearSkillsSection
        :skills="skills?.skills ?? []"
        :projects="projects?.projects ?? []"
      />
    </section>
    <section
      id="about"
      class="page-section page-band"
      aria-labelledby="about-title"
    >
      <LazyAboutSection
        :hydrate-on-interaction="USE"
        :interests="interests"
        :instagram="social?.instagram ?? undefined"
      />
    </section>
    <section
      v-if="spoken"
      id="recommendations"
      class="page-section"
      aria-labelledby="recommendations-title"
    >
      <LazyRecommendationsSection
        :hydrate-on-interaction="USE"
        :path="path?.path ?? []"
      />
    </section>
    <section
      v-if="posts?.posts.length"
      id="posts"
      class="page-section page-band"
      aria-labelledby="posts-title"
    >
      <LazyPostsSection
        :hydrate-on-interaction="USE"
        :posts="posts.posts"
      />
    </section>
    <section
      id="contact"
      class="page-section contact-section"
      aria-labelledby="contact-title"
    >
      <IdleContactSection />
    </section>
    <!-- The travel plugin takes this anchor: the sea rises and the boat sails back up to the scene (Spec 02). -->
    <a
      v-show="awayFromScene"
      href="#path"
      class="to-scene"
    ><SvgoBoat class="to-scene__boat" /><span class="to-scene__label">{{ t('footer.backToScene') }}</span></a>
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

<style lang="scss" scoped src="./index.scss"></style>
