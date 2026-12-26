// The six smoothness scenarios (issue 224, docs/plan/PLAN-V2.md), the same in Safari and in CI. Each one starts on a
// freshly loaded French home page.

/** The scenarios, in the order they run. */
export const SCENARIOS = ['rest', 'step', 'hop', 'scroll', 'step-window', 'project-window']

/**
 * Plays one scenario inside the page and records its frames. It is sent to the page as text, so it must use nothing
 * from outside its own body.
 * @param {string} name One of `SCENARIOS`.
 * @returns {Promise<{ frames: number[], effects: Record<string, number> }>} The intervals between the frames, and
 * the delays between an action and its effect, in milliseconds.
 */
export async function playScenario(name) {
  const frames = []
  const effects = {}
  let recording = false
  let lastFrame = 0

  /**
   * Finds an element that has to be there.
   * @param {string} selector Its selector.
   * @returns {HTMLElement} The element.
   */
  function find(selector) {
    const element = document.querySelector(selector)
    if (!element) throw new Error(`${name}: ${selector} is not on the page`)
    return element
  }

  /**
   * Waits for the next frame.
   * @returns {Promise<number>} Its time.
   */
  const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve))

  /**
   * Waits a while.
   * @param {number} duration In milliseconds.
   * @returns {Promise<void>} Resolved after it.
   */
  const pause = duration => new Promise(resolve => setTimeout(resolve, duration))

  /**
   * Waits, frame after frame, until something is true.
   * @param {() => boolean} condition What to wait for.
   * @returns {Promise<void>} Resolved at the first frame where it is true.
   */
  async function until(condition) {
    const limit = performance.now() + 30_000
    while (!condition()) {
      if (performance.now() > limit) throw new Error(`${name}: waited 30 s for ${condition}`)
      await nextFrame()
    }
  }

  /**
   * Acts, and measures the delay until the effect shows.
   * @param {string} label The name of the delay in the result.
   * @param {() => void} action What the visitor does.
   * @param {() => boolean} effect What they wait for.
   */
  async function time(label, action, effect) {
    const start = performance.now()
    action()
    await until(effect)
    effects[label] = Math.round(performance.now() - start)
  }

  /**
   * Notes the interval since the last frame, for as long as the recording runs.
   * @param {number} now The time of the frame.
   */
  function record(now) {
    if (!recording) return
    if (lastFrame) frames.push(now - lastFrame)
    lastFrame = now
    requestAnimationFrame(record)
  }

  /** Starts the recording, after what the scenario needed to get ready. */
  function startRecording() {
    recording = true
    requestAnimationFrame(record)
  }

  const scene = find('.path-scene')
  /**
   * Whether the boat has stopped at a step.
   * @returns {boolean} True once it has.
   */
  const arrived = () => scene.dataset.busy === 'false' && scene.dataset.position !== '0'
  /**
   * Whether a window is on the page.
   * @returns {boolean} True while one is.
   */
  const windowOpen = () => Boolean(document.querySelector('[role="dialog"]'))
  /** Leaves the port for the first step. */
  function sail() {
    find('.path-scene__sail-button').click()
  }

  /**
   * Sails to a stop with the mini-map, which only exists once the boat has left the port.
   * @param {number} index The stop.
   */
  async function hopTo(index) {
    sail()
    await until(arrived)
    document.querySelectorAll('.scene-map__stop')[index].click()
    await until(() => scene.dataset.busy === 'true')
    await until(arrived)
    await pause(500)
  }

  /**
   * Opens a window and closes it, twice: the first opening also loads its code.
   * @param {string} link The link that opens it.
   */
  async function openAndClose(link) {
    for (const turn of ['first', 'again']) {
      await time(`${turn}-open`, () => find(link).click(), windowOpen)
      await pause(700)
      await time(`${turn}-close`, () => document.querySelector('[role="dialog"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })), () => !windowOpen())
      await pause(700)
    }
  }

  const plays = {
    'rest': async () => {
      startRecording()
      await pause(10_000)
    },
    'step': async () => {
      startRecording()
      await time('crossing', sail, arrived)
    },
    'hop': async () => {
      sail()
      await until(arrived)
      await pause(500)
      const stops = document.querySelectorAll('.scene-map__stop')
      startRecording()
      await time('crossing', () => stops[stops.length - 1].click(), () => scene.dataset.busy === 'false' && scene.dataset.position === String(stops.length - 1))
    },
    'scroll': async () => {
      startRecording()
      // 24 px per frame, the pace of a brisk trackpad scroll; the height is read again as the sections below draw.
      const start = performance.now()
      let top = 0
      while (top < document.documentElement.scrollHeight - innerHeight) {
        // By time, not by frame: a page that drops frames must not get an easier scroll.
        top = (performance.now() - start) * 1.44
        scrollTo({ top, behavior: 'instant' })
        await nextFrame()
      }
    },
    'step-window': async () => {
      await hopTo(3)
      startRecording()
      await openAndClose('.step-text__more')
    },
    'project-window': async () => {
      find('.project-card__open').scrollIntoView({ block: 'center', behavior: 'instant' })
      await pause(1500)
      startRecording()
      await openAndClose('.project-card__open')
    },
  }

  await plays[name]()
  recording = false
  return { frames, effects }
}

/**
 * Whether the page can take a scenario: Vue has mounted and the scene has drawn. Sent to the page as text too.
 * @returns {boolean} True when it is ready.
 */
export function pageReady() {
  return document.querySelector('.path-scene')?.getAttribute('data-drawn') === 'true'
}

/**
 * The value under which a share of the values lies.
 * @param {number[]} values The values.
 * @param {number} share From 0 to 1: 0.5 for the median.
 * @returns {number} It, rounded to a tenth.
 */
export function quantile(values, share) {
  const sorted = [...values].sort((left, right) => left - right)
  return Math.round((sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))] ?? 0) * 10) / 10
}

/**
 * Sums a scenario up.
 * @param {number[]} frames The intervals between its frames, in milliseconds.
 * @returns {{ fps: number, median: number, p95: number, over50: number, longest: number }} Its figures.
 */
export function summarize(frames) {
  const total = frames.reduce((sum, interval) => sum + interval, 0)
  return {
    fps: total ? Math.round((frames.length / total) * 10_000) / 10 : 0,
    median: quantile(frames, 0.5),
    p95: quantile(frames, 0.95),
    over50: frames.filter(interval => interval > 50).length,
    longest: quantile(frames, 1),
  }
}
