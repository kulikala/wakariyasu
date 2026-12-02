#!/usr/bin/env node
// Write the modules of @wakariyasu/lang-<code> from the language packs of the skills that draw pages:
// packages/lang-<code>/dist/<skill>.js exports the words of skills/<skill>/lang/<code>/labels.json.
// Usage: node dev/lang-package.mjs <code>   (npm runs it in prepack and build of each lang package)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SKILLS = ['show-changes', 'session-status']
const code = process.argv[2]
if (!code || !/^[a-z]{2,3}(-[A-Za-z0-9]+)*$/.test(code)) {
  console.error('usage: node dev/lang-package.mjs <language code>')
  process.exit(2)
}
const out = join(ROOT, 'packages', `lang-${code}`, 'dist')
mkdirSync(out, { recursive: true })
for (const skill of SKILLS) {
  const words = JSON.parse(readFileSync(join(ROOT, 'skills', skill, 'lang', code, 'labels.json'), 'utf8'))
  writeFileSync(join(out, `${skill}.js`), `export default ${JSON.stringify(words)}\n`)
}
