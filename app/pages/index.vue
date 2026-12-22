<script setup lang="ts">
import { orderedSteps } from '#shared/content/steps'
import { homeGraph } from '#shared/content/jsonLd'
import { toMapEntries, toSceneStops } from '~/scene/model/stops'
import StepList from '~/components/steps/StepList.vue'
import ProjectGrid from '~/components/projects/ProjectGrid.vue'
import RecommendationsSection from '~/components/sections/RecommendationsSection.vue'
import PostsSection from '~/components/sections/PostsSection.vue'
import ContactSection from '~/components/sections/ContactSection.vue'

// Below the scene: hydrated after the scene, in a task of its own (issue 102).
const IdleStepList = hydrateWhenIdle(StepList)
const IdleProjectGrid = hydrateWhenIdle(ProjectGrid)
// Nothing to do there before a pointer or the focus reaches it: hydrated at first use only (issue 34). The tools
// (when visible) and the about sections are lazy components of Nuxt besides: their code (tooltips, carousel) loads at that first use, not
// with the page (Spec 18 JavaScript budget, decision 64).
const USE = ['pointerenter', 'pointerdown', 'click', 'focusin', 'keydown'] as const
const IdleRecommendationsSection = hydrateWhenUsed(RecommendationsSection)
const IdlePostsSection = hydrateWhenUsed(PostsSection)
// The travel to the contact moves its boat on the page itself, so the section waits for its first use too.
const IdleContactSection = hydrateWhenUsed(ContactSection)

const { locale, t } = useI18n()
const lang = computed(() => locale.value as 'fr' | 'en')
const { data: profile } = await useContentData('profile')
const { data: path } = await useContentData('path')
await useContentData('cv')
const cvLink = useCv()
const { data: projects } = await useContentData('projects')
const { data: skills } = await useContentData('skills')
const { data: interests } = await useContentData('interests')
const { data: social } = await useContentData('social')
const { data: posts } = await useContentData('posts')
const { data: availability } = await useContentData('availability')
// The hero's availability line (Spec 03, same data as the contact, Spec 09): from its date, or now once it has passed.
const availabilityLine = computed(() => {
  const until = availability.value?.until
  if (!availability.value || !until || until.startsWith('[')) return null
  const kinds = new Intl.ListFormat(lang.value, { type: 'disjunction' }).format(availability.value.openTo.map(kind => t(`availability.${kind}`)))
  if (new Date(until) <= new Date()) return t('availability.now', { kinds })
  const date = new Intl.DateTimeFormat(lang.value, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(until))
  return t('availability.from', { date, kinds })
})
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
// The floating "Retour à la scène" (mockup board Main `.totop`): offered once the path section is above the screen,
// and set aside over the footer, which has its own link and would sit under it.
const pathAbove = ref(false)
const footerShown = ref(false)
const awayFromScene = computed(() => pathAbove.value && !footerShown.value)
let pageWatch: IntersectionObserver | undefined
onMounted(() => {
  const section = document.getElementById('path')
  const footer = document.querySelector('footer')
  pageWatch = new IntersectionObserver(entries => entries.forEach((entry) => {
    if (entry.target === section) pathAbove.value = !entry.isIntersecting && entry.boundingClientRect.top < 0
    else footerShown.value = entry.isIntersecting
  }))
  if (section) pageWatch.observe(section)
  if (footer) pageWatch.observe(footer)
})
onBeforeUnmount(() => pageWatch?.disconnect())
const entries = computed(() => toMapEntries(path.value?.path ?? [], { locale: lang.value, start: t('scene.start'), call: t('scene.call') }))
useHomeSeo(profile, social)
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
        <p class="hero-actions">
          <UButton
            to="#projects"
            :prefetch="false"
            variant="outline"
            color="neutral"
            :label="t('hero.projects')"
          />
          <UButton
            to="#contact"
            :prefetch="false"
            variant="outline"
            color="neutral"
            :label="t('hero.contact')"
          />
          <UButton
            v-if="cvLink"
            :to="cvLink.file"
            external
            :download="cvLink.fileName"
            variant="outline"
            color="neutral"
            :aria-label="cvLink.label"
            :label="t('hero.cv')"
          />
        </p>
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
      <!-- Hydrated as it nears the screen, so its marks load little by little before the visitor gets there (decision
           76); Lighthouse does not scroll, so the first load does not pay for it. -->
      <LazySkillsSection
        :hydrate-on-visible="{ rootMargin: '400px' }"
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
        :hydrate-on-interaction="[...USE]"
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
      <IdleRecommendationsSection :path="path?.path ?? []" />
    </section>
    <section
      v-if="posts?.posts.length"
      id="posts"
      class="page-section page-band"
      aria-labelledby="posts-title"
    >
      <IdlePostsSection :posts="posts.posts" />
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
