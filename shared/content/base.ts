import { z } from 'zod'

/** Markers allowed while content is missing (Spec 14). */
export const MARKERS = ['[PLACEHOLDER]', '[TO PROVIDE]'] as const

export const marker = z.enum(MARKERS)
export const text = z.string().trim().min(1)
/** A text shown in both locales: a missing locale fails the build. */
export const localized = z.strictObject({ fr: text, en: text })
export const httpsUrl = z.url({ protocol: /^https$/ })
export const isoDate = z.iso.date()
