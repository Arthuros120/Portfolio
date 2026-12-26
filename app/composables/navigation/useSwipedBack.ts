/**
 * Whether the browser has just drawn its own animation for a Back or Forward, as Safari does for the swipe: the page
 * then changes without the wave (Spec 02), which would play the change a second time.
 * @returns The state, written by app/plugins/page-wave.client.ts.
 */
export const useSwipedBack = () => useState('swiped-back', () => false)
