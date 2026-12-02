export {}

interface WakariyasuPage {
  lang: string
  labels: Record<string, string>
  labelsModule?: string
  decoder?: string
}

interface Utfpack {
  unpack (s: string): Promise<Record<string, string | Uint8Array>>
}

declare global {
  var wakariyasuPage: WakariyasuPage
  var utfpack: Utfpack | undefined
}
