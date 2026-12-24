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
    // Openings of the mockup (board Main `.ovl`, `.dlg`, `.pp`): the backdrop fades in, a dialog or a menu rises a
    // little (issue 180). `site-motion` stops them under reduced motion (main.css).
    modal: {
      slots: {
        overlay: 'site-motion data-[state=open]:animate-[site-overlay-in_160ms_ease]',
        content: 'site-motion data-[state=open]:animate-[site-dialog-in_160ms_ease]',
      },
    },
    popover: {
      slots: {
        content: 'site-motion data-[state=open]:animate-[site-dialog-in_160ms_ease]',
      },
    },
  },
})
