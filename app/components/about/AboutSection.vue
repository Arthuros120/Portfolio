<script setup lang="ts">
import type { Content } from '#shared/content/schemas'

type Interests = Content['interests']

// “En dehors du code et de la gestion de projet” (Spec 08, mockup v10): photos, a few lines, and one card per
// interest with its drawn object. The DJ card spans the grid and links to its step and to the Instagram account.
const props = defineProps<{ interests: Interests | null | undefined, instagram?: string }>()
const { t } = useI18n()
const lang = useLang()
const cards = computed(() => props.interests?.interests ?? [])
// The account's name, as the link shows it (“@la_couleuvre_night”).
const handle = computed(() => `@${props.instagram?.replace(/\/+$/, '').split('/').pop()}`)
const interestCards = useTemplateRef<HTMLElement>('interestCards')
const away = useOutOfView(interestCards)
</script>

<template>
  <div class="about">
    <SectionWave :step="3" />
    <h2
      id="about-title"
      class="about__title"
    >
      {{ t('about.title') }}
    </h2>
    <div class="about__layout">
      <PhotoCarousel :photos="props.interests?.photos ?? '[TO PROVIDE]'" />
      <div class="about__body">
        <p
          v-if="props.interests?.about"
          class="about__text"
        >
          {{ props.interests.about[lang] }}
        </p>
        <ul
          ref="interestCards"
          class="about__cards"
          :data-away="away"
          :aria-label="t('about.interests')"
        >
          <li
            v-for="interest in cards"
            :key="interest.id"
            class="interest-card"
            :class="{ 'interest-card--wide': interest.step }"
          >
            <InterestArt
              :name="interest.illustration"
              class="interest-card__art"
            />
            <h3 class="interest-card__title">
              {{ interest.title[lang] }}
            </h3>
            <p class="interest-card__blurb">
              {{ interest.blurb[lang] }}
            </p>
            <p
              v-if="interest.step"
              class="interest-card__links"
            >
              <NuxtLink
                :to="{ query: { step: interest.step } }"
                :prefetch="false"
                class="interest-card__link"
              >
                {{ t('about.seeStep') }}
              </NuxtLink>
              <a
                v-if="instagram"
                :href="instagram"
                target="_blank"
                rel="noopener noreferrer"
                class="interest-card__link"
                :aria-label="`${t('about.instagram', { handle })}, ${t('footer.newTab')}`"
              >
                {{ t('about.instagram', { handle }) }}
              </a>
            </p>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "~/assets/scss/mixins" as *;

$radius: 0.5rem;

.about {
  @include section-frame;
}

.about__title {
  @include section-title;
  text-wrap: balance;
}

// Mockup `.ab`: photos beside the text from 64rem, above it before.
.about__layout {
  display: grid;
  gap: 2rem 3rem;

  @media (min-width: 64rem) {
    grid-template-columns: minmax(0, 19rem) minmax(0, 1fr);
    align-items: start;
  }
}

.about__body {
  min-width: 0;
}

.about__text {
  @include section-text(1.25rem);
}

// Mockup `.ab-g`: two columns, four from 40rem; the DJ card takes the whole row.
.about__cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem 1rem;
  margin: 0;
  padding: 0;
  list-style: none;

  @media (min-width: 40rem) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.interest-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 0.7rem 0.7rem 1rem;
  border: 1px solid var(--ui-border);
  border-radius: $radius;
  background: var(--ui-bg);
  box-shadow: 0 10px 20px -18px var(--site-shadow);

  &--wide {
    grid-column: 1 / -1;

    @media (min-width: 40rem) {
      // The drawing on the left, out of the flow: the texts are centred beside it.
      position: relative;
      justify-content: center;
      min-height: calc(9rem + 1.6rem + 2px);
      padding: 0.8rem 0.8rem 0.8rem calc(0.8rem + 13rem + 1.5rem);

      .interest-card__art {
        position: absolute;
        top: calc(50% - 4.5rem);
        left: 0.8rem;
        width: 13rem;
        margin: 0;
      }

      .interest-card__title {
        font-size: 1.25rem;
      }

      .interest-card__blurb {
        margin-top: 0;
      }

      .interest-card__links {
        margin-top: 1.2rem;
      }
    }
  }
}

// Mockup `.vgw`: the object stands on a pale wash panel, all five at one scale.
svg.interest-card__art {
  box-sizing: border-box;
  flex: none;
  width: 100%;
  height: 7.75rem;
  margin: 0 0 0.95rem;
  padding: 1.1rem 0.75rem 0.8rem;
  overflow: hidden;
  border-radius: 0.6rem;
  background: var(--site-wash);

  @media (min-width: 40rem) {
    height: 9rem;
  }
}

.interest-card__title {
  margin: 0;
  // Mockup `.ab-t`: the text face, not the titles' Chewy.
  font-family: var(--font-sans);
  padding-inline: 0.3rem;
  color: var(--ui-text-highlighted);
  font-size: 1.0625rem;
  line-height: 1.3;
  font-weight: 600;
}

.interest-card__blurb {
  margin: 0;
  margin-top: 0.25rem;
  padding-inline: 0.3rem;
  font-size: 0.875rem;
  line-height: 1.5;
}

.interest-card__links {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.25rem;
  margin: 1.25rem 0 1rem;
}

.interest-card__link {
  @include action-link;
}
</style>
