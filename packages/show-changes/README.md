# @wakariyasu/show-changes

Draws the diff review page that the skill `show-changes` of [wakariyasu](https://github.com/kulikala/wakariyasu) builds with `skills/show-changes/scripts/build.py`. The page loads this package from jsDelivr:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@wakariyasu/show-changes@0.1.0/+esm"></script>
```

## What the page provides

- `globalThis.wakariyasuPage = { lang, labels, labelsModule, decoder }`, set by a script before the package.
  - `labelsModule`: the URL of the words of a language that has a pack, `dist/lang-<code>.json` of this package (with `/+esm` on jsDelivr, which serves the JSON file as a module). Absent for a language without a pack.
  - `labels`: the words to put over those of `labelsModule` (every word for a language without a pack). It always holds `loadingData` and `dataLoadError`, which show while the data loads and when it cannot be opened.
  - `decoder`: the URL of utfpack's decoder module. When `globalThis.utfpack` exists (the decoder inside the page), its `unpack` is used instead.
- `<script type="text/plain" id="packed">`: the diff data packed with utfpack.
- `<div id="app" lang="…"></div>`: empty; the package draws the page into it.

## Language files

`dist/lang-<code>.json` holds the words of `skills/show-changes/lang/<code>/labels.json`, copied when the package is built.
