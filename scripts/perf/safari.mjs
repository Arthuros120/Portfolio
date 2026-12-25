// Plays the smoothness scenarios in the real Safari of a Mac (issue 224) and prints their figures as JSON.
// Usage: pnpm perf:safari [address] [runs], the address being staging by default. It then measures the scene's drawings
// alone, those of this checkout. Once per Mac: Safari, Settings,
// Developer, "Allow remote automation" (or `safaridriver --enable`). Leave the Safari window in front while it runs: a
// covered window draws no frame.
import { spawn } from 'node:child_process'
import { pageReady, playScenario, SCENARIOS, summarize } from './scenarios.mjs'
import { serveScene } from './scene-server.mjs'

const DRIVER = 'http://localhost:4799'
const [address = 'https://staging.arthurhamelin.fr/', runs = '1'] = process.argv.slice(2)

/**
 * Sends one WebDriver command to safaridriver.
 * @param {string} method The HTTP method.
 * @param {string} path The command.
 * @param {object} [body] Its parameters.
 * @returns {Promise<any>} Its value.
 */
async function command(method, path, body) {
  const response = await fetch(DRIVER + path, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) })
  const { value } = await response.json()
  if (!response.ok) throw new Error(`${path}: ${value.error}, ${value.message}`)
  return value
}

/**
 * Waits.
 * @param {number} duration In milliseconds.
 * @returns {Promise<void>} Resolved after it.
 */
const pause = duration => new Promise(resolve => setTimeout(resolve, duration))

/**
 * Repeats a question until its answer is yes.
 * @param {() => Promise<boolean>} question The question; an error counts as a no.
 * @param {string} what What is awaited, for the error.
 */
async function until(question, what) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await question().catch(() => false)) return
    await pause(200)
  }
  throw new Error(`Waited 20 s for ${what}`)
}

/**
 * Plays every scenario once, each on a page loaded anew.
 * @param {string} session The path of the WebDriver session.
 * @returns {Promise<Record<string, object>>} The figures of each scenario.
 */
async function playAll(session) {
  const figures = {}
  for (const name of SCENARIOS) {
    await command('POST', `${session}/url`, { url: address })
    await until(() => command('POST', `${session}/execute/sync`, { script: `return (${pageReady})()`, args: [] }), 'the scene')
    // What the page still loads when idle is not part of a scenario.
    await pause(2000)
    const result = await command('POST', `${session}/execute/async`, {
      script: `const done = arguments[1]; (${playScenario})(arguments[0]).then(done, error => done({ error: String(error) }))`,
      args: [name],
    })
    figures[name] = result.error ? result : { ...summarize(result.frames), ...result.effects }
    console.error(`${name}: ${JSON.stringify(figures[name])}`)
  }
  return figures
}

/**
 * Measures what a frame of the scene costs, whole and plane by plane, at three moments of the voyage.
 * @param {string} session The path of the WebDriver session.
 * @returns {Promise<Record<string, object>>} The costs of each moment, in milliseconds.
 */
async function measureScene(session) {
  const { address: bench, close } = await serveScene(process.cwd())
  const costs = {}
  try {
    await command('POST', `${session}/url`, { url: bench })
    await until(() => command('POST', `${session}/execute/sync`, { script: 'return globalThis.ready === true', args: [] }), 'the scene bench')
    for (const moment of ['port', 'step', 'crossing']) {
      const setup = { moment, width: 1440, height: 800, ratio: 2 }
      costs[moment] = await command('POST', `${session}/execute/sync`, { script: 'return measure(arguments[0], 60)', args: [setup] })
      console.error(`scene, ${moment}: ${costs[moment].frame} ms per frame`)
    }
  }
  finally {
    close()
  }
  return costs
}

const driver = spawn('safaridriver', ['--port', new URL(DRIVER).port], { stdio: 'inherit' })
let session = ''
try {
  await until(async () => (await command('GET', '/status')).ready !== false, 'safaridriver')
  const { sessionId, capabilities } = await command('POST', '/session', { capabilities: { alwaysMatch: { browserName: 'safari' } } })
  session = `/session/${sessionId}`
  await command('POST', `${session}/timeouts`, { script: 120_000, pageLoad: 60_000 })
  await command('POST', `${session}/window/rect`, { x: 0, y: 0, width: 1440, height: 900 })
  const results = []
  for (let run = 0; run < Number(runs); run++) results.push(await playAll(session))
  const scene = await measureScene(session)
  console.log(JSON.stringify({ address, date: new Date().toISOString(), safari: capabilities.browserVersion, results, scene }, null, 2))
}
finally {
  if (session) await command('DELETE', session).catch(() => {})
  driver.kill()
}
