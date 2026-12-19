import { z } from 'zod'
import { httpsUrl, isoDate, localized, marker, text } from './base'
import { repeatedPost } from './posts'

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'expected a lowercase slug')
/**
 * A path to a file under `public/`.
 * @param folder The folder under `public/`.
 * @param extensions The allowed extensions, as a regular expression alternation.
 * @returns The schema of that path.
 */
const publicFile = (folder: string, extensions: string) =>
  z.string().regex(new RegExp(`^/${folder}/[\\w./-]+\\.(${extensions})$`), `expected a file under /${folder}/`)

const image = z.strictObject({
  image: publicFile('projects', 'avif|webp|png|jpg|svg'),
  alt: localized,
})
const video = z.strictObject({
  video: publicFile('projects', 'mp4|webm'),
  poster: publicFile('projects', 'avif|webp|png|jpg'),
  captions: z.strictObject({ fr: publicFile('projects', 'vtt').optional(), en: publicFile('projects', 'vtt').optional() }).optional(),
  alt: localized,
})

/** The waiting drawings of the project cards (Spec 05, mockup), until real visuals arrive. */
export const PROJECT_COVERS = ['directory', 'sailboat', 'booking', 'waiting'] as const

export const projectsSchema = z.strictObject({
  projects: z.array(z.strictObject({
    id: slug,
    restricted: z.boolean().default(false),
    title: localized,
    summary: localized,
    /** What the project is, above its title (“Application web interne”). */
    kind: localized.optional(),
    /** Its frame, as a short chip (“stage à Miami”); a restricted project shows the lock instead. */
    frame: localized.optional(),
    /** The card's drawing when the media hold no image. */
    cover: z.enum(PROJECT_COVERS).default('waiting'),
    /** Rich text in Markdown. */
    description: localized,
    stack: z.array(slug).default([]),
    step: slug.nullable().optional(),
    media: z.array(z.union([image, video])).default([]),
  })),
})

export const skillsSchema = z.strictObject({
  skills: z.array(z.strictObject({
    id: slug,
    /** Group key; its label comes from the i18n files. */
    category: slug,
    label: text,
    blurb: localized,
    /** Key of a bundled monochrome mark, or of a neutral pictogram. */
    icon: text,
    since: z.union([z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/, 'expected YYYY-MM or YYYY'), marker]).optional(),
    status: z.literal('learning').optional(),
    projects: z.array(slug).default([]),
  })),
})

/** Drawn objects of the interest cards (Spec 08, mockup v10). */
export const INTEREST_ILLUSTRATIONS = ['sailboat', 'boxing-glove', 'carabiner', 'shop', 'turntable'] as const

/** A photo of Arthur in the about carousel (Spec 08); its text alternative is required. */
const photo = z.strictObject({
  image: publicFile('about', 'avif|webp|png|jpg'),
  alt: localized,
})

export const interestsSchema = z.strictObject({
  /** The few lines of the about section, written by Arthur. */
  about: localized.optional(),
  /** The carousel's photos, or a marker while they are missing. */
  photos: z.union([z.array(photo).min(1), marker]).optional(),
  interests: z.array(z.strictObject({
    id: slug,
    title: localized,
    blurb: localized,
    illustration: z.enum(INTEREST_ILLUSTRATIONS),
    /** Path step the card links to. */
    step: slug.optional(),
    /** DJ only: the club named on the card. */
    club: text.optional(),
  })),
})

export const postsSchema = z.strictObject({
  posts: z.array(z.strictObject({
    id: slug,
    url: z.union([httpsUrl, marker]),
    date: z.union([isoDate, marker]),
    title: localized,
    excerpt: localized,
    image: publicFile('posts', 'avif|webp|png|jpg').nullable().default(null),
    pinned: z.boolean().default(false),
  })).refine(posts => posts.filter(post => post.pinned).length <= 3, 'at most three pinned posts')
    .superRefine((posts, context) => {
      const repeated = repeatedPost(posts)
      if (repeated) context.addIssue({ code: 'custom', message: `a post appears twice: ${repeated}` })
    }),
})
