import { describe, expect, it } from 'vitest'
import { repeatedPost, selectPosts, type Post } from '../../shared/content/posts'
import { postsSchema } from '../../shared/content/sections'

/**
 * A post, for the tests.
 * @param id The post's id, also its url's end.
 * @param date Its date.
 * @param pinned Whether it is pinned.
 * @returns The post.
 */
function post(id: string, date: string, pinned = false): Post {
  return { id, url: `https://www.linkedin.com/posts/${id}`, date, title: { fr: id, en: id }, excerpt: { fr: id, en: id }, image: null, pinned }
}

describe('posts selection (Spec 10)', () => {
  it('shows the pinned posts and the three latest others, never one twice', () => {
    const posts = [
      post('old', '2025-01-01'), post('pin-a', '2026-12-01', true), post('new', '2026-11-30'), post('mid', '2026-06-01'),
      post('pin-b', '2025-05-01', true), post('later', '2026-08-01'), post('waiting', '[TO PROVIDE]'),
    ]
    const { pinned, recent } = selectPosts(posts)
    expect(pinned.map(entry => entry.id)).toEqual(['pin-a', 'pin-b'])
    expect(recent.map(entry => entry.id)).toEqual(['new', 'later', 'mid'])
  })

  it('puts the posts without a date last', () => {
    expect(selectPosts([post('waiting', '[TO PROVIDE]'), post('dated', '2026-01-01')]).recent.map(entry => entry.id)).toEqual(['dated', 'waiting'])
  })

  it('fails the build on a repeated id or url, not on two url markers', () => {
    expect(repeatedPost([post('a', '2026-01-01'), post('a', '2026-01-02')])).toBe('a')
    expect(repeatedPost([{ id: 'a', url: 'https://x.org/1' }, { id: 'b', url: 'https://x.org/1' }])).toBe('https://x.org/1')
    expect(repeatedPost([{ id: 'a', url: '[TO PROVIDE]' }, { id: 'b', url: '[TO PROVIDE]' }])).toBeNull()
    expect(postsSchema.safeParse({ posts: [post('a', '2026-01-01'), post('a', '2026-01-02')] }).success).toBe(false)
  })
})
