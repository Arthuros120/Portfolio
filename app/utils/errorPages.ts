/** The four error pages (Spec 15, mockup board Erreur): the codes that have their own drawing and words. */
export const ERROR_CODES = [404, 500, 403, 503] as const
export type ErrorCode = typeof ERROR_CODES[number]

/** Each error's drawing in app/assets/svg/bands/: the compass gone mad, the storm, the floats across the way, the boat ashore. */
export const ERROR_BANDS: Record<ErrorCode, string> = {
  404: 'lost-bearings',
  500: 'damage-aboard',
  403: 'restricted-waters',
  503: 'dry-dock',
}

/**
 * The error page to show for a status code: its own when it has one, the 500 page for any other server error, the
 * 404 page for any other client error.
 * @param status The HTTP status code.
 * @returns One of the four codes.
 */
export function errorPageFor(status: number): ErrorCode {
  if ((ERROR_CODES as readonly number[]).includes(status)) return status as ErrorCode
  return status >= 500 ? 500 : 404
}

/**
 * Whether the error page offers to try again: after a server error or during maintenance.
 * @param code The error page's code.
 * @returns True for 500 and 503.
 */
export function canRetry(code: ErrorCode) {
  return code === 500 || code === 503
}
