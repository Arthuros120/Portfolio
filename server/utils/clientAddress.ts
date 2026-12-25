import { createHmac } from 'node:crypto'
import { getRequestHeader, getRequestIP, useRuntimeConfig } from 'nuxt/server'
import type { RequestEvent } from 'nuxt/server'

/** The browsers named on the security screen. The order matters: Edge and Chrome also call themselves Safari. */
const BROWSERS = [[/\bEdg/, 'Edge'], [/\b(?:Firefox|FxiOS)\//, 'Firefox'], [/\b(?:Chrome|CriOS)\//, 'Chrome'], [/\bSafari\//, 'Safari']] as const

/** The devices named on the security screen. */
const DEVICES = [[/iPhone/, 'iPhone'], [/iPad/, 'iPad'], [/Android/, 'Android'], [/Macintosh/, 'Mac'], [/Windows/, 'Windows'], [/Linux/, 'Linux']] as const

/**
 * The address of the visitor. Scaleway overwrites `X-Real-IP` on every request, even when the visitor sends one, while
 * `X-Forwarded-For` can be forged (its “HTTP headers reference”, read on 2026-12-25).
 * @param event The request.
 * @returns The address given by the platform, or that of the connection when there is no platform (development).
 */
export function clientAddress(event: RequestEvent): string {
  return getRequestHeader(event, 'x-real-ip') || getRequestIP(event) || 'unknown'
}

/**
 * The visitor's address as the database keeps it. Keyed: a plain hash of an IPv4 address is reversed by trying them all.
 * @param event The request.
 * @returns The keyed hash, in hexadecimal.
 */
export function hashedAddress(event: RequestEvent): string {
  return createHmac('sha256', useRuntimeConfig().ipHashKey).update(clientAddress(event)).digest('hex')
}

/**
 * The visitor's browser and device, in words of a fixed list: what the visitor sends is never stored as is.
 * @param event The request.
 * @returns For example “Safari sur Mac”.
 */
export function browserLabel(event: RequestEvent): string {
  const agent = getRequestHeader(event, 'user-agent') ?? ''
  const browser = BROWSERS.find(([pattern]) => pattern.test(agent))?.[1] ?? 'Navigateur inconnu'
  const device = DEVICES.find(([pattern]) => pattern.test(agent))?.[1]
  return device ? `${browser} sur ${device}` : browser
}
