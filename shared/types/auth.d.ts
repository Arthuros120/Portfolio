declare module '#auth-utils' {
  /** What the sealed cookie holds: the session's id and nothing else (Spec 21). */
  interface User { sessionId: string }
}

export {}
