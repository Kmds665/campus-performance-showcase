export type Goal = { id: string, title: string, total: number, done: number, version: number }

export function plan(id: string, title: string, total: number): Goal {
  const name = title.trim()
  if (!name || name.length > 100 || !Number.isInteger(total) || total < 1 || total > 100)
    throw new RangeError('Titel und 1 bis 100 Einheiten erforderlich')
  return { id, title: name, total, done: 0, version: 1 }
}

export function complete(goal: Goal): Goal {
  return goal.done >= goal.total ? goal : { ...goal, done: goal.done + 1 }
}
