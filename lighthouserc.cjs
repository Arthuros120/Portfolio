// Lighthouse CI on the static output, mobile (Lighthouse default), median of 5 runs: with 3, the shared CI runners'
// noise put the blocking time's median on either side of its budget for the same code (issue 49).
// The budgets are Spec 18's acceptance criteria: they may only be tightened.
// Loosening any of them needs Arthur's explicit agreement, recorded in docs/specs/README.md.
module.exports = {
  ci: {
    collect: {
      staticDistDir: '.output/public',
      // The landing in both languages; error pages get their own checks with Spec 15.
      url: ['http://localhost/', 'http://localhost/en'],
      // A French browser, so the root is measured without the language redirect.
      settings: { chromeFlags: '--lang=fr-FR --accept-lang=fr-FR' },
      numberOfRuns: 5,
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.95, aggregationMethod: 'median-run' }],
        'categories:accessibility': ['error', { minScore: 1 }],
        'categories:best-practices': ['error', { minScore: 1 }],
        'categories:seo': ['error', { minScore: 1 }],
        'largest-contentful-paint': ['error', { maxNumericValue: 1800, aggregationMethod: 'median-run' }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.05, aggregationMethod: 'median-run' }],
        'total-blocking-time': ['error', { maxNumericValue: 150, aggregationMethod: 'median-run' }],
        // Transfer sizes (compressed), in bytes: 220 KB of JavaScript (Arthur, 2026-12-18), 500 KB in all, 30 requests.
        'resource-summary:script:size': ['error', { maxNumericValue: 220 * 1024 }],
        'resource-summary:total:size': ['error', { maxNumericValue: 500 * 1024 }],
        'resource-summary:total:count': ['error', { maxNumericValue: 30 }],
      },
    },
    upload: {
      // Reports stay in the CI artifacts: nothing is sent to a public server.
      target: 'filesystem',
      outputDir: '.lighthouseci',
    },
  },
}
