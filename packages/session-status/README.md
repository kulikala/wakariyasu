# @wakariyasu/session-status

Draws the status page that the skill `session-status` of [wakariyasu](https://github.com/kulikala/wakariyasu) builds with `skills/session-status/scripts/build.py`. The page loads this package from jsDelivr:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@wakariyasu/session-status@0.1.0/+esm"></script>
```

## What the page provides

- `globalThis.wakariyasuPage = { lang, labels, labelsModule }`, set by a script before the package.
  - `labelsModule`: the URL of the words of a language that has a pack, `dist/lang-<code>.json` of this package (with `/+esm` on jsDelivr, which serves the JSON file as a module). Absent for a language without a pack.
  - `labels`: the words to put over those of `labelsModule` (every word for a language without a pack).
- `<script type="application/json" id="data">`: the report.
- `<div id="app" lang="…"></div>`: empty; the package draws the page into it.

## Language files

`dist/lang-<code>.json` holds the words of `skills/session-status/lang/<code>/labels.json`, copied when the package is built.
