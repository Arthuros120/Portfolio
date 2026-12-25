import { describe, expect, it } from 'vitest'
import { adminMenuEntry } from '../../app/utils/adminMenu'
import { findAdminScreen } from '../../app/utils/adminScreen'

const files = { './admin/index.vue': 'home', './admin/candidatures/[id].vue': 'sheet', './admin/candidatures/index.vue': 'list', './admin/candidatures/nouvelle.vue': 'new', './admin/securite.vue': 'security' }

describe('findAdminScreen', () => {
  it.each([
    ['/admin', 'home', {}],
    ['/admin/securite', 'security', {}],
    ['/admin/candidatures', 'list', {}],
    ['/admin/candidatures/nouvelle', 'new', {}],
    ['/admin/candidatures/a%20b', 'sheet', { id: 'a b' }],
  ])('%s is %s', (path, load, params) => {
    expect(findAdminScreen(files, path)).toEqual({ load, params })
  })

  it('knows no other address', () => {
    for (const path of ['/admin/contacts', '/admin/candidatures/1/2', '/admin/index', '/admin/candidatures/%zz']) expect(findAdminScreen(files, path), path).toBeUndefined()
  })
})

describe('adminMenuEntry', () => {
  it('puts a sheet under its list, and nothing under the dashboard', () => {
    expect(adminMenuEntry('/admin')?.key).toBe('dashboard')
    expect(adminMenuEntry('/admin/candidatures/12')?.key).toBe('applications')
    expect(adminMenuEntry('/admin/unknown')).toBeUndefined()
  })
})
