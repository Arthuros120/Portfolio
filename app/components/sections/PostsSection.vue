<script setup lang="ts">
import { selectPosts, type Post } from '#shared/content/posts'

// “Carnet de bord” (Spec 10, mockup `.po-*`): the pinned posts as cards, then the three latest others as rows. Static
// links to LinkedIn, nothing loaded from it. The page leaves the section out when there is no post.
const props = defineProps<{ posts: Post[] }>()
const { locale, t } = useI18n()
const lang = computed(() => locale.value as 'fr' | 'en')
const lists = computed(() => selectPosts(props.posts))

/**
 * A post's date as the visitor reads it, or nothing while it is a marker (the production guard blocks those).
 * @param post The post.
 * @returns The formatted date, or null.
 */
function dateOf(post: Post): string | null {
  if (!/^\d/.test(post.date)) return null
  return new Intl.DateTimeFormat(lang.value, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(post.date))
}
</script>

<template>
  <div class="posts">
    <SectionWave :step="5" />
    <h2
      id="posts-title"
      class="posts__title"
    >
      {{ t('posts.title') }}
    </h2>
    <p class="posts__lead">
      {{ t('posts.lead') }}
    </p>
    <template v-if="lists.pinned.length">
      <h3 class="posts__heading">
        {{ t('posts.pinnedHeading') }}
      </h3>
      <ul class="posts__cards">
        <li
          v-for="post in lists.pinned"
          :key="post.id"
          class="post-card"
        >
          <div class="post-card__head">
            <div>
              <p class="post-card__meta">
                <span class="post-card__pin">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                  ><path d="M12 22V8M5 12H2a10 10 0 0 0 20 0h-3" /><circle
                    cx="12"
                    cy="5"
                    r="3"
                  /></svg>
                  <span class="sr-only">{{ t('posts.pinned') }}</span>
                </span>
                <time
                  v-if="dateOf(post)"
                  :datetime="post.date"
                >{{ dateOf(post) }}</time>
              </p>
              <h4 class="post__title">
                <a
                  class="post__link"
                  :href="post.url"
                  target="_blank"
                  rel="noopener noreferrer"
                >{{ post.title[lang] }}<span class="sr-only">, {{ t('posts.readHint') }}</span></a>
              </h4>
            </div>
            <img
              v-if="post.image"
              class="post-card__thumb"
              :src="post.image"
              alt=""
              loading="lazy"
              decoding="async"
            >
          </div>
          <p class="post__excerpt">
            {{ post.excerpt[lang] }}
          </p>
          <p
            class="post__go"
            aria-hidden="true"
          >
            {{ t('posts.read') }}<svg viewBox="0 0 24 24"><path d="M7 7h10v10M7 17 17 7" /></svg>
          </p>
        </li>
      </ul>
    </template>
    <template v-if="lists.recent.length">
      <h3 class="posts__heading">
        {{ t('posts.recentHeading') }}
      </h3>
      <ol class="posts__rows">
        <li
          v-for="post in lists.recent"
          :key="post.id"
          class="post-row"
        >
          <p class="post-row__date">
            <time
              v-if="dateOf(post)"
              :datetime="post.date"
            >{{ dateOf(post) }}</time>
          </p>
          <div>
            <h4 class="post__title">
              <a
                class="post__link"
                :href="post.url"
                target="_blank"
                rel="noopener noreferrer"
              >{{ post.title[lang] }}<span class="sr-only">, {{ t('posts.readHint') }}</span></a>
            </h4>
            <p class="post__excerpt">
              {{ post.excerpt[lang] }}
            </p>
          </div>
          <p
            class="post__go"
            aria-hidden="true"
          >
            LinkedIn<svg viewBox="0 0 24 24"><path d="M7 7h10v10M7 17 17 7" /></svg>
          </p>
        </li>
      </ol>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.posts {
  width: min(100%, 80rem);
  margin-inline: auto;
  padding: 1.75rem 1rem 3rem;
}

.posts__title {
  margin: 0 0 0.75rem;
  color: var(--ui-text-highlighted);
  font-size: clamp(2.25rem, 4.6vw, 3.5rem);
  line-height: 1.04;
  text-wrap: balance;
}

.posts__lead {
  max-width: 44rem;
  margin: 0 0 1.75rem;
  font-size: 1.0625rem;
  line-height: 1.6;
}

.posts__heading {
  margin: 1.5rem 0 0.75rem;
  color: var(--ui-text-highlighted);
  font-family: var(--font-sans);
  font-size: 1.0625rem;
  font-weight: 600;
  line-height: 1.3;

  .posts__lead + & {
    margin-top: 0;
  }
}

// Mockup `.po-g`: one, two then three columns.
.posts__cards {
  display: grid;
  gap: 0.9rem;
  margin: 0 0 1rem;
  padding: 0;
  list-style: none;

  @media (min-width: 40rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (min-width: 64rem) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.post-card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 1rem 1rem 0.25rem;
  border: 1px solid var(--ui-border);
  border-radius: 0.5rem;
  background: var(--ui-bg);
  transition: border-color 0.2s ease;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      border-color: var(--ui-primary);
    }
  }
}

.post-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;

  > div {
    min-width: 0;
  }
}

.post-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.15rem 0.7rem;
  margin: 0 0 0.35rem;
  color: var(--ui-text-muted);
  font-size: 0.8125rem;
  line-height: 1.35;
}

.post-card__pin {
  display: inline-flex;
  align-items: center;
  color: var(--ui-primary);

  svg {
    width: 0.9rem;
    height: 0.9rem;
    fill: none;
    stroke: currentcolor;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 2;
  }
}

// Mockup `.po-th`: a small square picture beside the title, only when the post has one.
.post-card__thumb {
  flex: none;
  width: 4.5rem;
  margin-bottom: 0.5rem;
  border: 1px solid var(--ui-border);
  border-radius: 0.5rem;
  background: var(--site-tint);
  aspect-ratio: 1;
  object-fit: cover;
}

.post__title {
  margin: 0 0 0.4rem;
  color: var(--ui-text-highlighted);
  font-size: 1.0625rem;
  font-weight: 600;
  line-height: 1.35;
}

// The whole card or row is the link (Spec 10: one focus stop): the link's box covers it.
.post__link {
  color: inherit;
  text-decoration: none;

  &::after {
    position: absolute;
    inset: 0;
    border-radius: 0.5rem;
    content: '';
  }

  &:focus-visible {
    outline: none;

    &::after {
      outline: 2px solid var(--ui-primary);
      outline-offset: -2px;
    }
  }
}

.post__excerpt {
  margin: 0 0 0.35rem;
  font-size: 0.875rem;
  line-height: 1.5;
}

// Mockup `.cgo`: the call at the foot of a card, its arrow moving on hover.
.post__go {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  min-height: 2.75rem;
  margin: auto 0 0;
  padding-top: 0.35rem;
  color: var(--ui-primary);
  font-size: 0.875rem;
  font-weight: 600;

  svg {
    width: 1rem;
    height: 1rem;
    fill: none;
    stroke: currentcolor;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 2;
    transition: transform 0.2s ease;
  }

  :is(.post-card, .post-row):hover & {
    text-decoration: underline;
    text-underline-offset: 0.18em;

    svg {
      transform: translateX(0.2rem);
    }
  }
}

// Mockup `.po-l`: the latest posts as rows, date, text, then the call.
.posts__rows {
  margin: 0 0 1rem;
  padding: 0;
  border-top: 1px solid var(--ui-border);
  list-style: none;
}

.post-row {
  position: relative;
  display: grid;
  gap: 0.1rem 1.5rem;
  padding: 0.9rem 0.5rem;
  border-bottom: 1px solid var(--ui-border);
  transition: background-color 0.15s ease;

  @media (min-width: 48rem) {
    grid-template-columns: 9.5rem minmax(0, 1fr) auto;
    align-items: baseline;
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      background: var(--site-tint);
    }
  }

  .post__title {
    margin: 0 0 0.2rem;
  }

  .post__excerpt,
  .post__go {
    min-height: 0;
    margin: 0;
    padding: 0;
  }
}

.post-row__date {
  margin: 0;
  white-space: nowrap;
  color: var(--ui-text-muted);
  font-size: 0.8125rem;
  line-height: 1.6;
}

@media (prefers-reduced-motion: reduce) {
  .post-card,
  .post-row,
  .post__go svg {
    transition: none;
  }
}
</style>
