import type { Skill } from '~/types/content'

/** How many marks of each group come with the page; the others load with their chunk (Spec 18 budget). */
const FIRST = 3
/** The pause between two groups' marks as they appear. */
const GROUP_PAUSE = 90

/**
 * The tools' marks (decision 76): the first ones of each group come with the page, the others load once the section is
 * mounted.
 * @param groups The groups of tools, in the order their marks appear.
 * @returns The marks by icon name, and whether the loading has ended.
 */
export function useSkillMarks(groups: Ref<{ category: string, skills: Skill[] }[]>) {
  const first = computed(() => groups.value.flatMap(group => group.skills.slice(0, FIRST)))
  /** True once the marks stop loading (all there, or the load failed): a tile still without one shows its initials. */
  const settled = ref(false)

  // The marks travel in the page's payload, not in its JavaScript: the client build drops this import (Spec 18 budget).
  // Only the marks of the first tools travel; the others come with their chunk.
  const marks = useState<Record<string, string>>('skill-marks', () => (import.meta.server
    ? Object.fromEntries(first.value.flatMap(skill => SKILL_MARKS[skill.icon] ? [[skill.icon, SKILL_MARKS[skill.icon]!]] : []))
    : {}))

  /**
   * Loads the marks still missing and shows them group by group, in place of their skeletons. Without them (network
   * failure) the tiles fall back to their initials.
   */
  async function loadMarks() {
    let all: Record<string, string>
    try {
      all = (await import('~/utils/drawings/skillMarks')).SKILL_MARKS
    }
    catch {
      settled.value = true
      return
    }
    const still = motionReduced()
    for (const group of groups.value) {
      marks.value = { ...marks.value, ...Object.fromEntries(group.skills.flatMap(skill => all[skill.icon] ? [[skill.icon, all[skill.icon]!]] : [])) }
      if (!still) await new Promise(resolve => setTimeout(resolve, GROUP_PAUSE))
    }
    // A tool without a free mark shows its initials once every group is there.
    settled.value = true
  }

  onMounted(loadMarks)
  return { marks, settled }
}
