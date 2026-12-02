// A Vite plugin for the page packages: copy the language packs of a skill into the package's build, as
// dist/lang-<code>.json from skills/<skill>/lang/<code>/labels.json. The page loads the file of its language from
// jsDelivr (with /+esm, which serves a JSON file as a module whose default export is the object), so the words stay
// written only in the skill's labels.json.
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

export default function langFiles (skill) {
  return {
    name: 'wakariyasu-lang-files',
    apply: 'build',
    closeBundle () {
      const source = join(ROOT, 'skills', skill, 'lang')
      const out = join(ROOT, 'packages', skill, 'dist')
      mkdirSync(out, { recursive: true })
      for (const code of readdirSync(source)) {
        const labels = join(source, code, 'labels.json')
        if (existsSync(labels)) copyFileSync(labels, join(out, `lang-${code}.json`))
      }
    }
  }
}
