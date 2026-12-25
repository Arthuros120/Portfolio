import { describe, expect, it } from 'vitest'
import { connectionSettings } from '../../server/database/connection'

describe('connection to the database', () => {
  it('checks the certificate of a distant server, whatever the address says', () => {
    for (const query of ['', '?sslmode=require', '?sslmode=disable', '?sslmode=no-verify&uselibpqcompat=true']) {
      const settings = connectionSettings(`postgres://user:secret@database.example/portfolio${query}`)
      expect(settings.ssl).toEqual({ rejectUnauthorized: true })
      expect(settings.connectionString).toBe('postgres://user:secret@database.example/portfolio')
    }
  })

  it('goes without TLS on this machine only', () => {
    expect(connectionSettings('postgres://user@localhost:5432/portfolio').ssl).toBe(false)
    expect(connectionSettings('postgres://user@localhost.example/portfolio').ssl).toEqual({ rejectUnauthorized: true })
  })

  it('gives up after ten seconds', () => {
    expect(connectionSettings('postgres://user@localhost/portfolio').connectionTimeoutMillis).toBe(10_000)
  })
})
