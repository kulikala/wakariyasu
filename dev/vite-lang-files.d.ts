import type { Plugin } from 'vite'

/** Write skills/<skill>/lang/<code>/labels.json into packages/<skill>/dist/lang/<code>.js as a module when the package is built. */
export default function langFiles (skill: string): Plugin
