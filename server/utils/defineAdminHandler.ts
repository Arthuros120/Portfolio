import { createError, defineEventHandler, getRouterParams, getValidatedQuery, readValidatedBody } from 'nuxt/server'
import type { RequestEvent } from 'nuxt/server'
import { z } from 'zod'
import type { Session } from '../repositories/sessions'
import { withoutDetails } from './areaErrors'
import { isChange, requireAreaRequest } from './areaRequest'
import { requireFreshSession, requireSession } from './session'

/** What a route expects. Whatever has no schema must be empty: an unknown field is refused, not ignored (Spec 21). */
export interface AdminHandlerOptions<Body, Query, Params, Open extends boolean> {
  /** The JSON body; use `z.strictObject`. */
  body?: z.ZodType<Body>
  /** The query of the address; use `z.strictObject`. */
  query?: z.ZodType<Query>
  /** The parameters of the route. */
  params?: z.ZodType<Params>
  /** Asks for a passkey check less than five minutes old. */
  fresh?: boolean
  /** For the sign-in and the setup only, which check who asks by themselves (`OPEN_ROUTES`). */
  open?: Open
}

/** What a route receives, checked. */
export interface AdminInput<Body, Query, Params, Open extends boolean> {
  /** The open session; null on an open route. */
  session: Open extends true ? null : Session
  /** The body. */
  body: Body
  /** The query. */
  query: Query
  /** The parameters. */
  params: Params
}

const nothing = z.strictObject({})

/** The handlers made here, so that a test can find a route that is not one. */
const adminHandlers = new WeakSet<object>()

/**
 * Tells whether a route goes through `defineAdminHandler`.
 * @param handler The default export of a route.
 * @returns False for a route written without it, which must not ship.
 */
export const isAdminHandler = (handler: object): boolean => adminHandlers.has(handler)

/**
 * Makes a route of the private area. It checks the request and the session again, after the middleware: two locks, not
 * one (Spec 21, “Access control”). The session comes before the input, so a visitor learns nothing of what is expected.
 * @param options What the route expects.
 * @param handler The route itself.
 * @returns The handler to export.
 */
export function defineAdminHandler<Result, Body = undefined, Query = object, Params = object, Open extends boolean = false>(
  options: AdminHandlerOptions<Body, Query, Params, Open>,
  handler: (event: RequestEvent, input: AdminInput<Body, Query, Params, Open>) => Promise<Result> | Result,
) {
  const adminHandler = defineEventHandler((event): Promise<Result> => withoutDetails(async () => {
    requireAreaRequest(event)
    const session = options.open ? null : await (options.fresh ? requireFreshSession : requireSession)(event)
    // An address with a malformed id leads nowhere, like one with an unknown id.
    const params = (options.params ?? nothing).safeParse(getRouterParams(event, { decode: true }))
    if (!params.success) throw createError({ status: 404, message: 'Not found' })
    const query = await getValidatedQuery(event, value => (options.query ?? nothing).parse(value))
    const body = isChange(event) ? await readValidatedBody(event, value => (options.body ?? nothing.optional()).parse(value)) : undefined
    return handler(event, { session, params: params.data, query, body } as AdminInput<Body, Query, Params, Open>)
  }))
  adminHandlers.add(adminHandler)
  return adminHandler
}
