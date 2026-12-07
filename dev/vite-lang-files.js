// A Vite plugin for the page packages: write the language packs of a skill into the package's build, as the module
// dist/lang/<code>.js whose default export is the object in skills/<skill>/lang/<code>/labels.json. The page imports
// the module of its language by name through its import map, so the words stay written only in the skill's labels.json.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

export default function langFiles (skill) {
  return {
    name: 'wakariyasu-lang-files',
    apply: 'build',
    closeBundle () {
      const source = join(ROOT, 'skills', skill, 'lang')
      const out = join(ROOT, 'packages', skill, 'dist', 'lang')
      mkdirSync(out, { recursive: true })
      for (const code of readdirSync(source)) {
        const labels = join(source, code, 'labels.json')
        if (existsSync(labels)) writeFileSync(join(out, `${code}.js`), `export default ${JSON.stringify(JSON.parse(readFileSync(labels, 'utf8')))}\n`)
      }
    }
  }
}
