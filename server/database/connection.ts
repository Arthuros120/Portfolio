import type { PoolConfig } from 'pg'

/** Time given to a connection: the database sleeps when idle and takes a few seconds to wake up (Spec 21). */
export const CONNECTION_TIMEOUT = 10_000

/** The hosts of a database on this machine, the only ones reached without TLS. */
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]']

/**
 * Tells whether an address is that of a database on this machine.
 * @param url The PostgreSQL address.
 * @returns True for this machine.
 */
export const isLocalDatabase = (url: string): boolean => LOCAL_HOSTS.includes(new URL(url).hostname)

/**
 * Settings of the connections to the database: the server's certificate is always checked, except on this machine.
 * @param url The PostgreSQL address, credentials included.
 * @returns The settings of the `pg` driver.
 */
export function connectionSettings(url: string): PoolConfig {
  const address = new URL(url)
  // What the address says of TLS would replace the setting below, down to `sslmode=disable`.
  for (const name of [...address.searchParams.keys()]) {
    if (name.startsWith('ssl') || name === 'uselibpqcompat') address.searchParams.delete(name)
  }
  return {
    connectionString: address.href,
    connectionTimeoutMillis: CONNECTION_TIMEOUT,
    ssl: isLocalDatabase(url) ? false : { rejectUnauthorized: true },
  }
}
