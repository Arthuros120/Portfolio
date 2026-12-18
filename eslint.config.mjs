// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    ignores: ['docs/**', 'assets/**'],
  },
  // Code standards (Spec 18, decision 34). `t` is vue-i18n's translation function, `x` and `y` are canvas
  // coordinates: the only short names Arthur accepted (2026-12-18).
  {
    rules: {
      'id-length': ['error', { min: 2, exceptions: ['t', 'x', 'y'], properties: 'never' }],
      'max-lines': ['error', { max: 500 }],
      'complexity': ['error', 15],
    },
  },
  {
    files: ['**/*.?([cm])[jt]s?(x)', '**/*.vue'],
    rules: {
      // Every named function: declarations, class and object methods, and arrow functions or function
      // expressions stored in a variable. Inline callbacks (`.map(step => …)`, computed getters) are left out (Arthur, 2026-12-18).
      'jsdoc/require-jsdoc': ['error', {
        require: { FunctionDeclaration: true, MethodDefinition: true, ArrowFunctionExpression: false, FunctionExpression: false },
        contexts: ['VariableDeclarator > ArrowFunctionExpression', 'VariableDeclarator > FunctionExpression', 'Property[method=true] > FunctionExpression'],
      }],
      // The block states the purpose, the parameters and the return value.
      'jsdoc/require-description': 'error',
      'jsdoc/require-param': ['error', { checkDestructured: false }],
      'jsdoc/require-param-description': 'error',
      'jsdoc/require-returns': 'error',
    },
  },
)
