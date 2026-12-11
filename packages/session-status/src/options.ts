// The options of the wk- parts that are read from attributes, kept apart from the parts so that they can be tested.

// The attribute `accent` takes one CSS color, or two separated by a space for the light and the dark appearance. It
// colors the part's accent and its decision marks, so that a part can take the page's own color.
export function accentStyle (accent: unknown): Record<string, string> | undefined {
  if (typeof accent !== 'string' || !accent.trim()) return undefined
  const [light, dark] = accent.trim().split(/\s+/)
  const color = dark ? `light-dark(${light}, ${dark})` : light
  const soft = `color-mix(in oklab, ${color} 14%, var(--color-panel))`
  return { display: 'contents', '--color-accent': color, '--color-accent-soft': soft, '--color-decision': color, '--color-decision-soft': soft }
}

// The attribute `words` replaces words of the part, such as the names of a table's columns: a JSON object whose keys are
// the keys of the language pack.
export function parseWords (words: unknown): Record<string, string> {
  if (words && typeof words === 'object') return words as Record<string, string>
  if (typeof words !== 'string' || !words.trim()) return {}
  try {
    const value = JSON.parse(words) as unknown
    return value && typeof value === 'object' ? value as Record<string, string> : {}
  } catch {
    console.error('wk-: the attribute words is not a JSON object', words)
    return {}
  }
}

// A comma-separated list of names, such as the columns or views a part offers, kept to the names the part knows and
// in the order given. An empty or unknown list gives every name the part knows.
export function pickList<T extends string> (value: string | undefined, known: readonly T[]): T[] {
  const asked = (value || '').split(',').map(name => name.trim()).filter((name): name is T => (known as readonly string[]).includes(name))
  return asked.length ? [...new Set(asked)] : [...known]
}
