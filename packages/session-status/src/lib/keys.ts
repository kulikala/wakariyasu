// A key for each item of a list that follows the item when a report that arrives adds, removes or moves others, so that
// what the reader opened or is typing stays with its item. Items of the same name are told apart by their order.
export function itemKeys<T> (items: T[], nameOf: (item: T) => string): string[] {
  const seen = new Map<string, number>()
  return items.map(item => {
    const name = nameOf(item)
    const n = seen.get(name) ?? 0
    seen.set(name, n + 1)
    return n ? `${name}#${n}` : name
  })
}

// The place of an item in a new list, or -1 when it is gone.
export function followItem<T> (before: T[], index: number, after: T[], nameOf: (item: T) => string): number {
  const key = itemKeys(before, nameOf)[index]
  return key === undefined ? -1 : itemKeys(after, nameOf).indexOf(key)
}
