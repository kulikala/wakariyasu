// The shape of the data that skills/show-changes/scripts/build.py writes; see validate() there.

export type Scope = 'diff' | 'full' | 'after'
export type Layout = 'unified' | 'split' | 'inline'
export type Whitespace = 'spaceShow' | 'spaceIgnore'
export type Theme = 'light' | 'dark' | 'hybrid'
export type SourceKind = 'git' | 'plain' | 'patch' | 'files'

export interface DiffFile {
  path: string
  old?: string | null
  status: string
  added?: number | null
  deleted?: number | null
  binary: boolean
  body: string
  notice: string
  old_mode?: string | null
  new_mode?: string | null
  full_body?: string | null
}

export interface DiffSource {
  name: string
  kind?: SourceKind
  base_ref: string
  target_ref: string
  base: string
  target: string
  merge_base?: boolean
  commits: Array<[string, string, string]>
  files: DiffFile[]
}

export interface DiffData {
  schema_version: number
  title: string
  generated_at: string
  data_version: string
  group_depth: number
  full_text: boolean
  initial_scope: Scope
  lang?: string
  labels?: Record<string, string>
  sources: DiffSource[]
}

export interface FileItem {
  id: string
  file: DiffFile
  source: DiffSource
  ri: number
}

export interface Counts {
  added?: number | null
  deleted?: number | null
}
