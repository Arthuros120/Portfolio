import { describe, expect, it } from 'vitest'
import { interestsSchema, postsSchema, projectsSchema, skillsSchema } from '../../shared/content/sections'

describe('section schemas', () => {
  it('accept empty lists, which hide their section', () => {
    expect(projectsSchema.safeParse({ projects: [] }).success).toBe(true)
    expect(skillsSchema.safeParse({ skills: [] }).success).toBe(true)
    expect(interestsSchema.safeParse({ interests: [] }).success).toBe(true)
    expect(postsSchema.safeParse({ posts: [] }).success).toBe(true)
  })

  it('reject more than three pinned posts', () => {
    /**
     * A pinned post, for the test.
     * @param id The post's id.
     * @returns The raw post.
     */
    const post = (id: string) => ({ id, url: 'https://example.org', date: '2026-01-01', title: { fr: 't', en: 't' }, excerpt: { fr: 'e', en: 'e' }, pinned: true })
    expect(postsSchema.safeParse({ posts: ['a', 'b', 'c', 'd'].map(post) }).success).toBe(false)
  })
})
