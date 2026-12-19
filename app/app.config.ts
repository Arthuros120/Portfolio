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
      // The mockup's outline pill (`.ub.out`) stands on the page's ground, not see-through, also over the scene.
      compoundVariants: [{ color: 'neutral', variant: 'outline', class: 'bg-default' }],
    },
  },
})
