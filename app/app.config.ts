export default defineAppConfig({
  ui: {
    colors: {
      primary: 'sky',
      neutral: 'slate',
    },
    // Pill buttons (Spec 12, mockup v3).
    button: {
      slots: {
        base: 'rounded-full',
      },
    },
  },
})
