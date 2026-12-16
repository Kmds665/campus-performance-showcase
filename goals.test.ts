import test from 'node:test'
import assert from 'node:assert/strict'
import { plan, complete } from './goals.ts'

test('Ziele brauchen einen Titel und eine erreichbare Zahl ganzer Einheiten', () => {
  assert.throws(() => plan('a','  ',1))
  for (const n of [0, -1, 2.5, 101, NaN]) assert.throws(() => plan('a','SQL',n))
})
test('Abschluss verändert die ursprüngliche Ansicht nicht', () => {
  const sql = plan('a','SQL',3)
  assert.equal(complete(sql).done,1)
  assert.equal(sql.done,0)
})
test('Ein erreichtes Ziel wird beim erneuten Abschluss nicht überzählt', () => {
  const goal = complete(plan('a','SQL',1))
  assert.equal(complete(goal).done,1)
})
