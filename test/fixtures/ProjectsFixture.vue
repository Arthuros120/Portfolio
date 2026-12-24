<script setup lang="ts">
// E2E fixture for the project details and lightbox (#33), built only when E2E_FIXTURES=true: never in production.
// The real content has no media yet, so these made-up projects carry some; they never reach content/.
/**
 * The same text in both languages.
 * @param text The text.
 * @returns It, for French and English.
 */
function alt(text: string) {
  return { fr: text, en: text }
}
const projects = [
  {
    id: 'demo',
    restricted: false,
    title: alt('Demo project'),
    kind: alt('Site web'),
    summary: alt('A demo summary.'),
    description: alt('<h3>Heading</h3><p>A paragraph with <strong>emphasis</strong>.</p><ul><li>One</li><li>Two</li></ul>'),
    cover: 'waiting' as const,
    stack: ['nuxt'],
    step: null,
    media: [
      { image: '/favicon.svg', alt: alt('First picture') },
      { video: '/projects/none.mp4', poster: '/favicon.svg', alt: alt('A video') },
      { image: '/favicon.svg', alt: alt('Third picture') },
    ],
  },
  {
    id: 'bare',
    restricted: true,
    title: alt('Bare project'),
    summary: alt('No media.'),
    description: alt('<p>Text.</p>'),
    cover: 'directory' as const,
    stack: [],
    step: null,
    media: [],
  },
]
const { open } = useDetailModal('project')
</script>

<template>
  <main id="content">
    <UButton
      label="Open demo"
      @click="open('demo')"
    />
    <ProjectModal
      :projects="projects"
      :path="[]"
    />
  </main>
</template>
