import sprite from '~/assets/drawings/skill-marks.svg?url'

/** The pause between two groups' marks as they appear. */
const GROUP_PAUSE = 90

/**
 * The loading of the tools' marks (decision 76). They are one image, which the style sheet asks for; without JavaScript
 * they simply show. The section mounts as it nears the screen: if the image is not there yet, the tiles wait behind a
 * skeleton, then the marks appear group by group.
 * @param groups The groups of tools, in the order their marks appear.
 * @returns How many groups show their marks, and whether the image failed: the tiles then show their initials.
 */
export function useSkillMarks(groups: Ref<unknown[]>) {
  const shown = ref(Infinity)
  const failed = ref(false)

  onMounted(async () => {
    const image = new Image()
    image.src = sprite
    if (image.complete) return
    shown.value = 0
    try {
      await image.decode()
    }
    catch {
      failed.value = true
    }
    while (shown.value < groups.value.length && !motionReduced()) {
      shown.value++
      await new Promise(resolve => setTimeout(resolve, GROUP_PAUSE))
    }
    shown.value = Infinity
  })

  return { shown, failed }
}
