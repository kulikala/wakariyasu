import type { Plugin } from 'vite'

/** Copy skills/<skill>/lang/<code>/labels.json into packages/<skill>/dist/lang-<code>.json when the package is built. */
export default function langFiles (skill: string): Plugin
