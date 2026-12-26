import { SceneEngine } from './engine'
import { runCall, type SceneMessage, type WorkerMessage } from './host'

// The boat scene's worker: it runs the engine on the OffscreenCanvas the page hands over (see SceneHost).

/** The worker's scope, typed with what it uses: the project's types describe the page, not a worker. */
const scope = globalThis as unknown as {
  postMessage: (message: SceneMessage) => void
  addEventListener: (type: 'message', listener: (event: MessageEvent<WorkerMessage>) => void) => void
}

// A browser with OffscreenCanvas but no animation frames in workers gets a timer at the same pace.
if (!('requestAnimationFrame' in globalThis)) {
  Object.assign(globalThis, {
    requestAnimationFrame: (callback: FrameRequestCallback) => setTimeout(() => callback(performance.now()), 16),
    cancelAnimationFrame: (handle: number) => clearTimeout(handle),
  })
}

let engine: SceneEngine | null = null

scope.addEventListener('message', (event) => {
  const message = event.data
  if (message.kind === 'start') {
    engine = new SceneEngine(message.canvas, {
      ...message.options,
      onStatus: status => scope.postMessage({ kind: 'status', status }),
      onMotion: motion => scope.postMessage({ kind: 'motion', motion }),
    })
    return
  }
  if (engine) runCall(engine, message)
})
