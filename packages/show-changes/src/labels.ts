let labels: Record<string, string> = {}

export function setLabels (next: Record<string, string> | undefined) {
  labels = next || {}
}

export function T (key: string, vars: Record<string, string | number> = {}) {
  return String(labels[key] ?? key).replace(/\{(\w+)\}/g, (match, name) => name in vars ? String(vars[name]) : match)
}

// build.py writes notices in English. These are its sentences, replaced by the page's word for each one.
const NOTICE_SOURCE: Record<string, string> = {
  noticeBinary: 'This is a binary file.',
  noticeNoDiff: 'There is no difference in content.',
  noticeSubmodule: 'For a submodule, the diff of the referenced commit is shown.',
  noticeUnreadable: 'Bytes that are not valid UTF-8 are shown as \\xNN.',
  noticeNoFull: 'The full text cannot be restored from a diff file, so it is not included.'
}

export function noticeText (notice: string) {
  return Object.entries(NOTICE_SOURCE).reduce<string>((text, [key, source]) => text.split(source).join(T(key)), notice)
}
