declare module '*.css?inline' {
  const css: string
  export default css
}

declare module 'lucide/dist/esm/icons/*.mjs' {
  type SVGProps = Record<string, string | number | undefined>
  type IconNode = [tag: string, attrs: SVGProps][]
  const icon: IconNode
  export default icon
}
