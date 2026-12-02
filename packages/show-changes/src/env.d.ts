declare module '*.css?inline' {
  const css: string
  export default css
}

declare module 'lucide/dist/esm/icons/*.mjs' {
  const icon: Array<[string, Record<string, string>?]>
  export default icon
}
