import type { RuntimeConfig } from 'nuxt/schema'

/** The run-time configuration of the tests, changed by the test that needs another one. */
export const runtimeConfig = {
  databaseUrl: '',
  appSecret: 'a-secret-of-the-tests-long-enough-to-seal',
  ipHashKey: 'a-key-of-the-tests',
  suppressionKey: 'another-key-of-the-tests',
  adminSetupToken: '',
  purgeSecret: '',
  adminOrigin: 'https://site.example',
  session: { name: '__Host-session', maxAge: 43_200, cookie: { sameSite: 'strict', httpOnly: true, secure: true, path: '/' } },
  mail: { from: 'bonjour@site.example', folder: '', host: '', port: 465, password: '' },
  anthropic: { apiKey: '', model: 'a-model' },
  webauthn: { register: {}, authenticate: {} },
  public: {},
}

/**
 * Stands in for the configuration the server build provides.
 * @returns The configuration of the tests.
 */
export function useRuntimeConfig(): RuntimeConfig {
  return runtimeConfig as unknown as RuntimeConfig
}
