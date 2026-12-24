import type { z } from 'zod'
import type { postsSchema } from './sections'

export type Post = z.infer<typeof postsSchema>['posts'][number]

/**
 * Newest first; a post whose date is still a marker goes last, in file order (ISO dates compare as text).
 * @param posts The posts to order.
 * @returns A new, ordered list.
 */
function newestFirst(posts: Post[]): Post[] {
  /**
   * Whether a post's date is a real date, not a marker.
   * @param post The post.
   * @returns True for an ISO date.
   */
  const dated = (post: Post) => /^\d/.test(post.date)
  return [...posts].sort((first, second) => {
    if (dated(first) !== dated(second)) return dated(first) ? -1 : 1
    return dated(first) ? second.date.localeCompare(first.date) : 0
  })
}

/**
 * The two lists of the posts section (Spec 10): the pinned posts, then the three latest that are not pinned, so no
 * post appears twice.
 * @param posts Every post of `posts.yaml`.
 * @returns The pinned and the recent posts, newest first.
 */
export function selectPosts(posts: Post[]): { pinned: Post[], recent: Post[] } {
  const ordered = newestFirst(posts)
  return { pinned: ordered.filter(post => post.pinned), recent: ordered.filter(post => !post.pinned).slice(0, 3) }
}

/**
 * The first id or url that two posts share, which fails the build (Spec 10: a post never appears twice).
 * @param posts Every post of `posts.yaml`.
 * @returns The repeated value, or null.
 */
export function repeatedPost(posts: Pick<Post, 'id' | 'url'>[]): string | null {
  const seen = new Set<string>()
  for (const post of posts) {
    for (const value of [post.id, post.url]) {
      // Two posts still waiting for their url share the marker: that is not a duplicate.
      if (value.startsWith('[')) continue
      if (seen.has(value)) return value
      seen.add(value)
    }
  }
  return null
}
