# @wakariyasu/show-changes

Draws the diff review page that the skill `show-changes` of [wakariyasu](https://github.com/kulikala/wakariyasu) builds with `skills/show-changes/scripts/build.py`. The package is an ES module that imports its dependencies and its words modules by name. The page resolves those names, for example with an import map that points each name to a file of the version in this package's `dependencies`, served from a CDN or from any other place:

```html
<script type="importmap">
{
  "imports": {
    "@wakariyasu/show-changes": "<location of this package>/dist/index.js",
    "@wakariyasu/show-changes/lang/": "<location of this package>/dist/lang/",
    …
  }
}
</script>
<script type="module">import '@wakariyasu/show-changes'</script>
```

A page that cannot use an import map provides `globalThis.utfpack` and every word in `labels` without `pack`; the package then imports neither `utfpack` nor a words module by name. Its other imports must then come as URLs, as in an ES module build of the package in which a CDN has replaced each name with a URL.

## What the page provides

- The names this package imports, resolved (see above): `vue`, `lucide/dist/esm/icons/`, `highlight.js/lib/core`, `highlight.js/lib/languages/<name>`, `@wakariyasu/copy-selection`, `utfpack` (utfpack's decoder module) and `@wakariyasu/show-changes/lang/`.
- `globalThis.wakariyasuPage = { lang, labels, pack }`, set by a script before the package.
  - `pack`: the code of the language pack whose words the package imports, as `@wakariyasu/show-changes/lang/<pack>.js`. Absent for a language without a pack.
  - `labels`: the words to put over those of the pack (every word for a language without a pack). It always holds `loadingData` and `dataLoadError`, which show while the data loads and when it cannot be opened.
- `globalThis.utfpack`, optional: utfpack's decoder, as the module or as the object its inline script defines. When it is set, the package uses its `unpack` instead of importing `utfpack`.
- `<script type="text/plain" id="packed">`: the diff data packed with utfpack.
- `<div id="app" lang="…"></div>`: empty; the package draws the page into it.

## Language files

`dist/lang/<code>.js` is a module whose default export is the words of `skills/show-changes/lang/<code>/labels.json`, written when the package is built.

## Provenance

`@wakariyasu/show-changes`, like the other `@wakariyasu/` packages, is published to npm from the `packages/show-changes` folder of [kulikala/wakariyasu](https://github.com/kulikala/wakariyasu) by the workflow `.github/workflows/publish.yml` of that repository, through npm trusted publishing. For each version, npm records which commit and which workflow run built it, a record called provenance. The version's page on npmjs.com shows the record, and `npm audit signatures` in a project that installs the package verifies it.
