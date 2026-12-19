<script setup lang="ts">
import type { Post } from '#shared/content/posts'

// E2E fixture for the posts section (#37), built only when E2E_FIXTURES=true: never in production. Its posts are fakes
// for the test: two pinned, four others, so the oldest one must stay out of the recent list.
/**
 * The same fake text in both locales, marked with its locale.
 * @param text The text.
 * @returns The localized text.
 */
const words = (text: string) => ({ fr: `${text} (fr)`, en: `${text} (en)` })
const posts: Post[] = [
  { id: 'pinned-new', url: 'https://www.linkedin.com/posts/fixture-pinned-new', date: '2026-12-01', title: words('Pinned new'), excerpt: words('Pinned excerpt'), image: '/favicon.svg', pinned: true },
  { id: 'oldest', url: 'https://www.linkedin.com/posts/fixture-oldest', date: '2024-01-10', title: words('Oldest'), excerpt: words('Oldest excerpt'), image: null, pinned: false },
  { id: 'recent-one', url: 'https://www.linkedin.com/posts/fixture-recent-one', date: '2026-11-20', title: words('Recent one'), excerpt: words('Recent excerpt'), image: null, pinned: false },
  { id: 'pinned-old', url: 'https://www.linkedin.com/posts/fixture-pinned-old', date: '2025-03-02', title: words('Pinned old'), excerpt: words('Pinned excerpt'), image: null, pinned: true },
  { id: 'recent-two', url: 'https://www.linkedin.com/posts/fixture-recent-two', date: '2026-10-05', title: words('Recent two'), excerpt: words('Recent excerpt'), image: null, pinned: false },
  { id: 'recent-three', url: 'https://www.linkedin.com/posts/fixture-recent-three', date: '2026-09-15', title: words('Recent three'), excerpt: words('Recent excerpt'), image: null, pinned: false },
]
</script>

<template>
  <main
    id="content"
    tabindex="-1"
  >
    <section
      id="posts"
      aria-labelledby="posts-title"
    >
      <PostsSection :posts="posts" />
    </section>
  </main>
</template>
