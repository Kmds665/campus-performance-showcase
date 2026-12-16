export type Material = {
  id: string
  title: string
  chapter: string
  kind: 'Skript' | 'Übung' | 'Karteikarten'
  favorite: boolean
}

export type Filters = { query: string; chapter: string; favoritesOnly: boolean }

export function filterMaterials(items: readonly Material[], filters: Filters): Material[] {
  const words = filters.query.trim().toLocaleLowerCase('de').split(/\s+/)
  return items.filter(item => {
    if (filters.chapter && item.chapter !== filters.chapter) return false
    if (filters.favoritesOnly && !item.favorite) return false
    const haystack = [item.title, item.chapter, item.kind].join(' ').toLocaleLowerCase('de')
    return words.every(word => haystack.includes(word))
  })
}

// Selection survives filter changes. Each action computes its own, narrower scope.
export function actionIds(items: readonly Material[], filters: Filters, selected: ReadonlySet<string>) {
  return new Set(filterMaterials(items, filters).filter(item => selected.has(item.id)).map(item => item.id))
}

export function setFavorites(items: readonly Material[], filters: Filters,
                             selected: ReadonlySet<string>, favorite: boolean): Material[] {
  const targets = actionIds(items, filters, selected)
  return items.map(item => targets.has(item.id) ? { ...item, favorite } : item)
}
