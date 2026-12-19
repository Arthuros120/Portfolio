<script setup lang="ts">
import type { Content } from '#shared/content/schemas'

type Interests = Content['interests']

// “En dehors du code et de la gestion de projet” (Spec 08, mockup v10): photos, a few lines, and one card per
// interest with its drawn object. The DJ card spans the grid and links to its step and to the Instagram account.
const props = defineProps<{ interests: Interests | null | undefined, instagram?: string }>()
const { locale, t } = useI18n()
const lang = computed(() => locale.value as 'fr' | 'en')
const cards = computed(() => props.interests?.interests ?? [])
// The account's name, as the link shows it (“@la_couleuvre_night”).
const handle = computed(() => `@${props.instagram?.replace(/\/+$/, '').split('/').pop()}`)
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
          class="about__cards"
          :aria-label="t('about.interests')"
        >
          <li
            v-for="interest in cards"
            :key="interest.id"
            class="interest-card"
            :class="{ 'interest-card--wide': interest.step }"
          >
            <span class="interest-card__art">
              <InterestArt :name="interest.illustration" />
            </span>
            <div class="interest-card__text">
              <h3 class="interest-card__title">
                {{ interest.title[lang] }}
              </h3>
              <p class="interest-card__blurb">
                {{ interest.blurb[lang] }}
              </p>
            </div>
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
              >
                {{ t('about.instagram', { handle }) }}<span class="sr-only">, {{ t('footer.newTab') }}</span>
              </a>
            </p>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
$radius: 0.5rem;

.about {
  width: min(100%, 80rem);
  margin-inline: auto;
  padding: 1.75rem 1rem 3rem;
}

.about__title {
  margin: 0 0 1.5rem;
  color: var(--ui-text-highlighted);
  font-size: clamp(2.25rem, 4.6vw, 3.5rem);
  line-height: 1.04;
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
  max-width: 44rem;
  margin: 0 0 1.25rem;
  font-size: 1.0625rem;
  line-height: 1.6;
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
  gap: 0.25rem;
  min-width: 0;
  padding: 0.7rem 0.7rem 1rem;
  border: 1px solid var(--ui-border);
  border-radius: $radius;
  background: var(--ui-bg);
  box-shadow: 0 10px 20px -18px var(--site-shadow);

  &--wide {
    grid-column: 1 / -1;

    @media (min-width: 40rem) {
      display: grid;
      grid-template-columns: 13rem minmax(0, 1fr);
      align-items: center;
      gap: 0.2rem 1.5rem;
      padding: 0.8rem;

      .interest-card__art {
        grid-row: 1 / span 2;
        align-self: center;
        margin: 0;
      }

      .interest-card__text {
        align-self: end;
      }

      .interest-card__links {
        align-self: start;
      }

      .interest-card__title {
        font-size: 1.25rem;
      }
    }
  }
}

// Mockup `.vgw`: the object stands on a pale wash panel, all five at one scale.
.interest-card__art {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  box-sizing: border-box;
  height: 7.75rem;
  margin: 0 0 0.7rem;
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
  padding-inline: 0.3rem;
  font-size: 0.875rem;
  line-height: 1.5;
}

.interest-card__links {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.25rem;
  margin: 0;
  padding-inline: 0.3rem;
}

.interest-card__link {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  color: var(--ui-primary);
  font-size: 0.875rem;
  font-weight: 600;
  text-underline-offset: 0.18em;

  &:hover,
  &:focus-visible {
    text-decoration: underline;
  }
}
</style>
