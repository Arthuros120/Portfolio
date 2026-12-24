/**
 * The names of the tools by id, for the projects' stacks (`projects.yaml` only holds the ids).
 * @returns The names as a computed.
 */
export function useSkillLabels() {
  const { data: skills } = useContentData('skills')
  return computed(() => new Map((skills.value?.skills ?? []).map(skill => [skill.id, skill.label])))
}
