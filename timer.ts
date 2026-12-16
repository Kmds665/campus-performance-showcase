// One focus session. Callers supply milliseconds from the same monotonic clock.
export type Timer =
  | { readonly state: 'running', readonly deadline: number }
  | { readonly state: 'paused', readonly remaining: number }
  | { readonly state: 'finished' }

export type Action = 'pause' | 'resume' | 'tick'

export function start(duration: number, now: number): Timer {
  if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(now + duration)) {
    throw new RangeError('Expected a positive duration and a finite deadline')
  }
  return { state: 'running', deadline: now + duration }
}

// A delayed callback must not extend a session. Only a pause freezes time.
export function update(timer: Timer, action: Action, now: number): Timer {
  if (!Number.isFinite(now)) throw new RangeError('Invalid time')
  switch (timer.state) {
    case 'finished':
      return timer
    case 'paused':
      return action === 'resume' ? start(timer.remaining, now) : timer
    case 'running': {
      const remaining = timer.deadline - now
      if (remaining <= 0) return { state: 'finished' }
      return action === 'pause' ? { state: 'paused', remaining } : timer
    }
  }
}

export function remainingMs(timer: Timer, now: number): number {
  switch (timer.state) {
    case 'running': return Math.max(0, timer.deadline - now)
    case 'paused': return timer.remaining
    case 'finished': return 0
  }
}
