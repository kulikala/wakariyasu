let labels = {}

export function setLabels (next) {
  labels = next || {}
}

export function T (key, vars = {}) {
  return String(labels[key] ?? key).replace(/\{(\w+)\}/g, (match, name) => name in vars ? vars[name] : match)
}

// build.py writes notices in English. These are its sentences, replaced by the page's word for each one.
const NOTICE_SOURCE = {
  noticeBinary: 'This is a binary file.',
  noticeNoDiff: 'There is no difference in content.',
  noticeSubmodule: 'For a submodule, the diff of the referenced commit is shown.',
  noticeUnreadable: 'Bytes that are not valid UTF-8 are shown as \\xNN.',
  noticeNoFull: 'The full text cannot be restored from a diff file, so it is not included.'
}

export function noticeText (notice) {
  return Object.entries(NOTICE_SOURCE).reduce((text, [key, source]) => text.split(source).join(T(key)), notice)
}
