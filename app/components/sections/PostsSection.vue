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
                  <SvgoIconsPin />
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
            {{ t('posts.read') }}<SvgoIconsArrowUpRight aria-hidden="true" />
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
            LinkedIn<SvgoIconsArrowUpRight aria-hidden="true" />
          </p>
        </li>
      </ol>
    </template>
  </div>
</template>

<style lang="scss" scoped src="./PostsSection.scss"></style>
