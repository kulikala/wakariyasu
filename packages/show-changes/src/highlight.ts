import hljs from 'highlight.js/lib/core'
import type { LanguageFn } from 'highlight.js'
import { languageForPath } from './diff.ts'

// Same nine languages the single-file template registered, loaded only when the data uses them.
const LANGUAGES: Record<string, () => Promise<{ default: LanguageFn }>> = {
  javascript: () => import('highlight.js/lib/languages/javascript'),
  typescript: () => import('highlight.js/lib/languages/typescript'),
  python: () => import('highlight.js/lib/languages/python'),
  bash: () => import('highlight.js/lib/languages/bash'),
  yaml: () => import('highlight.js/lib/languages/yaml'),
  xml: () => import('highlight.js/lib/languages/xml'),
  css: () => import('highlight.js/lib/languages/css'),
  json: () => import('highlight.js/lib/languages/json'),
  sql: () => import('highlight.js/lib/languages/sql')
}

/** Load and register the languages that the given files select, before the first render. */
export async function loadLanguages (files: Array<{ path: string }> | undefined) {
  const names = new Set<string>()
  for (const file of files || []) {
    const name = languageForPath(file.path)
    if (name && LANGUAGES[name]) names.add(name)
  }
  // A language that cannot be loaded is left out, and its files are shown without colors.
  await Promise.all([...names].map(async name => {
    try {
      const module = await LANGUAGES[name]()
      hljs.registerLanguage(name, module.default)
    } catch {}
  }))
}
