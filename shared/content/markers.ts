// Apart from base.ts so that client code can read them without bundling zod (Spec 18 script budget).
/** Markers allowed while content is missing (Spec 14). */
export const MARKERS = ['[PLACEHOLDER]', '[TO PROVIDE]'] as const
