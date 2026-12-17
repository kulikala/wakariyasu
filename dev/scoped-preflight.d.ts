import type { Plugin } from 'vite'

export const SCOPE: string
export function scopeSelector (selector: string): string | null
export function scopeCss (css: string): string
export function writeScopedPreflight (packageDir: string): void
export default function scopedPreflight (packageDir?: string): Plugin
