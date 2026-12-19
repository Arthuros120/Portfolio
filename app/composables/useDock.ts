/** Where the boat of the contact port is (Spec 09): moored, gone while the travel runs, or sailing in. */
export type Dock = 'moored' | 'away' | 'arriving'

/**
 * The state of the contact port's boat, shared by the travel (app/plugins/travel.client.ts) and the port. Moored by
 * default, so the page without JavaScript and with reduced motion shows the boat at its pontoon.
 * @returns The shared state.
 */
export function useDock() {
  return useState<Dock>('contact-dock', () => 'moored')
}
