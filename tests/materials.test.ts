import { test } from 'node:test'
import assert from 'node:assert/strict'
import { actionIds, filterMaterials, setFavorites } from '../src/materials.ts'
import type { Material } from '../src/materials.ts'

const items: Material[] = [
  { id: 'a', title: 'Graphen', chapter: 'Algorithmen', kind: 'Übung', favorite: false },
  { id: 'b', title: 'Graphen', chapter: 'Mathematik', kind: 'Skript', favorite: false },
  { id: 'c', title: 'Bäume', chapter: 'Algorithmen', kind: 'Skript', favorite: true }
]
const all = { query: '', chapter: '', favoritesOnly: false }
const alg = { ...all, chapter: 'Algorithmen' }
const selected = new Set(['a', 'b'])

test('a filter hides one selected item and excludes it from the operation', () => {
  const updated = setFavorites(items, alg, selected, true)
  assert.deepEqual(updated.map(x => x.favorite), [true, false, true])
  assert.equal(updated[1], items[1])
  assert.equal(items[0].favorite, false)
})

test('resetting filters restores the original selection', () => {
  assert.deepEqual([...actionIds(items, alg, selected)], ['a'])
  assert.deepEqual([...actionIds(items, all, selected)], ['a', 'b'])
})

test('search combines words across fields and ignores case and extra spaces', () => {
  const query = '  üBuNg   GRaphen '
  assert.deepEqual(filterMaterials(items, { ...alg, query }), [items[0]])
})

test('an empty result or empty selection leaves every item unchanged', () => {
  assert.deepEqual(setFavorites(items, { ...all, query: 'xyz' }, selected, true), items)
  assert.deepEqual(setFavorites(items, all, new Set(), true), items)
})

test('favorite filter and unknown IDs cannot affect hidden items', () => {
  const ids = new Set(['a', 'c', 'missing'])
  const updated = setFavorites(items, { ...all, favoritesOnly: true }, ids, false)
  assert.deepEqual(updated.map(x => x.favorite), [false, false, false])
  assert.equal(updated[0], items[0])
})

test('the target set is exactly the intersection for every selection in the fixture', () => {
  for (let mask = 0; mask < 8; mask++) {
    const ids = new Set(items.filter((_, i) => mask & (1 << i)).map(x => x.id))
    for (const filters of [all, alg, { ...alg, favoritesOnly: true }, { ...all, query: 'skript' }]) {
      const expected = filterMaterials(items, filters).map(x => x.id).filter(id => ids.has(id))
      assert.deepEqual([...actionIds(items, filters, ids)], expected)
    }
  }
})
