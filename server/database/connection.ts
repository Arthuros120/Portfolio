import type { PoolConfig } from 'pg'

/** Time given to a connection: the database sleeps when idle and takes a few seconds to wake up (Spec 21). */
export const CONNECTION_TIMEOUT = 10_000

/** The hosts of a database on this machine, the only ones reached without TLS. */
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]']

/**
 * Reads the address of a database, without what follows its name: the driver lets a query replace the host (`?host=`) and
 * the TLS settings, so an address could look local and lead elsewhere, or drop the check of the certificate.
 * @param url The PostgreSQL address, credentials included.
 * @returns The address alone.
 */
function parseAddress(url: string): URL {
  // `URL.canParse` first: the error of `new URL` carries the whole address, password included, up to the logs.
  if (!URL.canParse(url)) throw new Error('The address of the database is not valid')
  const address = new URL(url)
  address.search = ''
  address.hash = ''
  return address
}

/**
 * Tells whether an address is that of a database on this machine.
 * @param url The PostgreSQL address.
 * @returns True for this machine.
 */
export const isLocalDatabase = (url: string): boolean => LOCAL_HOSTS.includes(parseAddress(url).hostname)

/**
 * Settings of the connections to the database: the server's certificate is always checked, except on this machine.
 * @param url The PostgreSQL address, credentials included.
 * @returns The settings of the `pg` driver.
 */
export const connectionSettings = (url: string): PoolConfig => ({
  connectionString: parseAddress(url).href,
  connectionTimeoutMillis: CONNECTION_TIMEOUT,
  ssl: isLocalDatabase(url) ? false : { rejectUnauthorized: true },
})
