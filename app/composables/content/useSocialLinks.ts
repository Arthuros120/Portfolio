/** The networks a link is shown for, in order (Spec 10). */
const NETWORKS = [
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'github', label: 'GitHub' },
  { key: 'instagram', label: 'Instagram' },
] as const

/**
 * The social links of `social.yaml`, for the footer and the contact; an empty optional link is left out.
 * @returns The links as a computed.
 */
export function useSocialLinks() {
  const { data: social } = useContentData('social')
  return computed(() => NETWORKS.flatMap((network) => {
    const href = social.value?.[network.key]
    return href ? [{ ...network, href }] : []
  }))
}
