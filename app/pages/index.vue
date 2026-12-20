<script setup lang="ts">
import { orderedSteps } from '#shared/content/steps'
import { homeGraph } from '#shared/content/jsonLd'
import { toMapEntries, toSceneStops } from '~/scene/model/stops'
import StepList from '~/components/steps/StepList.vue'
import ProjectGrid from '~/components/projects/ProjectGrid.vue'
import SkillsSection from '~/components/sections/SkillsSection.vue'
import AboutSection from '~/components/sections/AboutSection.vue'
import RecommendationsSection from '~/components/sections/RecommendationsSection.vue'
import PostsSection from '~/components/sections/PostsSection.vue'
import ContactSection from '~/components/sections/ContactSection.vue'

// Below the scene: hydrated after the scene, in a task of its own (issue 102).
const IdleStepList = hydrateWhenIdle(StepList)
const IdleProjectGrid = hydrateWhenIdle(ProjectGrid)
// Nothing to do there before a pointer or the focus reaches it: hydrated at first use only (issue 34).
const IdleSkillsSection = hydrateWhenUsed(SkillsSection)
const IdleAboutSection = hydrateWhenUsed(AboutSection)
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
      <IdleSkillsSection
        :skills="skills?.skills ?? []"
        :projects="projects?.projects ?? []"
      />
    </section>
    <section
      id="about"
      class="page-section page-band"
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
// The sections under the scene (mockup `.section`): each one rises over the one before with a wave crest of its
// own colour (`.section::before`), so the page reads as layers of sea.
.page-section {
  position: relative;
  background: var(--ui-bg);

  &::before {
    position: absolute;
    right: 0;
    bottom: calc(100% - 1px);
    left: 0;
    height: 16px;
    background: inherit;
    content: '';
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='16' viewBox='0 0 80 16'%3E%3Cpath d='M0 16V9q20-12 40 0t40 0v7z'/%3E%3C/svg%3E") repeat-x left bottom / 80px 16px;
    pointer-events: none;
  }
}

// The last section is the port: the near sea under the text, and its crest the colour of the port's sky.
.contact-section {
  background: var(--scene-sea3);

  &::before {
    background: var(--port-sky);
  }
}

// A section on the pale sea between sections (mockup `.bd-wash`).
.page-band {
  background: var(--site-wash);
}

// The sections far below the scene are not laid out or painted before they near the screen: less work during the load
// (Spec 18 TBT budget). The browser keeps their last size, so anchors and the scroll do not jump. On the content, not
// the section: that containment clips, and would cut the section's wave crest.
#skills > *,
#about > *,
#recommendations > *,
#posts > * {
  content-visibility: auto;
  contain-intrinsic-size: auto 60rem;
}

// Until a section is first drawn it takes this estimate. WebKit has no scroll anchoring, so a wrong one moves what is
// on screen when the section above is drawn, and a click lands beside its target. Content heights (the padding
// adds to them) measured at 1280 and 390 px wide.
#skills > * {
  contain-intrinsic-size: auto 51rem;

  @media (width < 48rem) {
    contain-intrinsic-size: auto 200rem;
  }
}

#about > * {
  contain-intrinsic-size: auto 40rem;

  @media (width < 48rem) {
    contain-intrinsic-size: auto 95rem;
  }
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

// Mockup `.idv`: one line under the CTAs, the accent dot as the light of availability; phones read it at Contact.
.hero-availability {
  display: none;
  align-items: center;
  gap: 0.5rem;
  margin: 0.95rem 0 0;
  font-size: 0.8125rem;
  line-height: 1.4;

  &::before {
    flex: none;
    width: 0.7rem;
    height: 0.7rem;
    border-radius: 9999px;
    background: var(--site-accent);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--site-accent) 35%, transparent);
    content: '';
  }

  @media (min-width: 75rem) {
    display: flex;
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
