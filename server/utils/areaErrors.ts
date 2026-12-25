import { createError, isNuxtError } from 'nuxt/server'

/**
 * Runs a step of the private area without letting an unexpected error out as it is: those of the database quote the
 * request and its values, so a name or an e-mail address would end in the logs (Spec 21, “Personal data”).
 * @param step The step.
 * @returns What it returns.
 */
export async function withoutDetails<Result>(step: () => Promise<Result> | Result): Promise<Result> {
  try {
    return await step()
  }
  catch (error) {
    if (isNuxtError(error)) throw error
    // Drizzle wraps the error of PostgreSQL, whose code and constraint name say enough.
    const { cause = error } = error as { cause?: unknown }
    const { name, code, constraint } = cause as { name?: string, code?: string, constraint?: string }
    console.error('[admin] unexpected error:', [name, code, constraint].filter(Boolean).join(' '))
    throw createError({ status: 500, message: 'Server error' })
  }
}
