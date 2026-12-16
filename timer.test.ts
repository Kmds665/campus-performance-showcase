import { test } from 'node:test'
import assert from 'node:assert/strict'
import { remainingMs, start, update } from './timer.ts'

const minute = 60_000

test('Nach zwölf Minuten im Hintergrund bleiben genau 13 Minuten', () => {
  const timer = start(25 * minute, 500)
  const now = 500 + 12 * minute
  assert.equal(remainingMs(update(timer, 'tick', now), now), 13 * minute)
})

test('Eine Pause zählt nicht als Lernzeit', () => {
  const paused = update(start(25 * minute, 0), 'pause', 10 * minute)
  assert.equal(remainingMs(paused, 30 * minute), 15 * minute)
  const resumed = update(paused, 'resume', 30 * minute)
  assert.equal(remainingMs(resumed, 44 * minute), minute)
  assert.equal(update(resumed, 'tick', 45 * minute).state, 'finished')
})

test('Doppelklicks auf Pause und Fortsetzen verschieben das Ende nicht', () => {
  const paused = update(start(1000, 0), 'pause', 200)
  const again = update(paused, 'pause', 300)
  const running = update(again, 'resume', 500)
  assert.equal(remainingMs(update(running, 'resume', 600), 700), 600)
})

test('Am Endzeitpunkt hat der Abschluss Vorrang vor einer Pause', () => {
  const finished = update(start(1000, 0), 'pause', 1000)
  assert.equal(finished.state, 'finished')
  assert.equal(update(finished, 'resume', 2000).state, 'finished')
})

test('Ein verspätetes Signal liefert keine negative Restzeit', () => {
  const timer = start(1000, 100)
  assert.equal(remainingMs(timer, 5000), 0)
  assert.equal(update(timer, 'tick', 5000).state, 'finished')
})

test('Ungültige Zeitangaben werden abgewiesen', () => {
  for (const duration of [0, -1, NaN, Infinity]) {
    assert.throws(() => start(duration, 0), RangeError)
  }
  assert.throws(() => update(start(1000, 0), 'tick', NaN), RangeError)
})
