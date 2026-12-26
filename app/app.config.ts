export default defineAppConfig({
  ui: {
    colors: {
      primary: 'sky',
      neutral: 'slate',
    },
    // Pill buttons (Spec 12, mockup v3): 44 px at least each way, and the large ones of the mockup (`.ub`, `.gob`).
    button: {
      slots: {
        // On one line, also when the text comes in the slot, without the label's own box (issue 231).
        base: 'rounded-full justify-center whitespace-nowrap',
      },
      variants: {
        size: {
          md: { base: 'min-h-11 min-w-11 px-3.5' },
          xl: { base: 'min-h-12 min-w-11 pr-5.5 pl-4.5 gap-[.55rem] font-semibold', leadingIcon: 'size-5' },
        },
      },
      // The mockup's outline pill (`.ub.out`) stands on the page's ground, not see-through, also over the scene.
      compoundVariants: [{ color: 'neutral', variant: 'outline', class: 'bg-default' }],
    },
    // Openings of the mockup (board Main `.ovl`, `.dlg`, `.pp`): the backdrop fades in, a dialog or a menu rises a
    // little (issue 180). `site-motion` stops them under reduced motion (main.css). A window closes faster than Nuxt
    // UI's 200 ms: from the key to its end, closing has to fit in 200 ms (issue 229).
    modal: {
      slots: {
        overlay: 'site-motion',
        content: 'site-motion',
      },
      // On the variant, not on the slots: Nuxt UI's own animations are there, and they came after ours.
      variants: {
        transition: {
          true: {
            overlay: 'data-[state=open]:animate-[site-overlay-in_160ms_ease] data-[state=closed]:animate-[fade-out_110ms_ease-out]',
            content: 'data-[state=open]:animate-[site-dialog-in_160ms_ease] data-[state=closed]:animate-[scale-out_110ms_ease-out]',
          },
        },
        // The theme sets its own ground in this variant, which wins over the slot.
        overlay: { true: { overlay: 'bg-(--site-veil) backdrop-blur-[3px]' } },
      },
    },
    popover: {
      slots: {
        content: 'rounded-[.9rem] border border-accented shadow-[0_1.4rem_2.6rem_-1.4rem_var(--site-shadow)] ring-0 site-motion data-[state=open]:animate-[site-dialog-in_160ms_ease]',
      },
    },
    // The dark bubble of the mockup (`.sk-tip`): several lines, not the single one of the theme.
    tooltip: {
      slots: {
        content: 'h-auto max-w-60 rounded-lg bg-inverted px-[.7rem] py-2 text-[.8125rem] leading-[1.4] text-inverted shadow-none ring-0',
        text: 'overflow-visible whitespace-normal',
      },
    },
    // The switch of the mockup's accessibility panel (`.ax-sw`): 44 by 24 px, its border drawn.
    switch: {
      variants: {
        size: {
          md: {
            base: 'h-6 w-11 border border-accented px-0.5 data-[state=checked]:border-primary data-[state=unchecked]:bg-elevated',
            container: 'h-5.5',
            thumb: 'size-4.5 shadow-none ring-1 ring-accented ring-inset data-[state=checked]:translate-x-5 data-[state=checked]:ring-0 data-[state=checked]:group-active/switch:translate-x-4.5',
          },
        },
      },
    },
  },
})
