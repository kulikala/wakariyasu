# @wakariyasu/session-status

Draws the status page that the skill `session-status` of [wakariyasu](https://github.com/kulikala/wakariyasu) builds with `skills/session-status/scripts/build.py`. The package is an ES module that imports its dependencies and its words modules by name. The page resolves those names, for example with an import map that points each name to a file of the version in this package's `dependencies`, served from a CDN or from any other place:

```html
<script type="importmap">
{
  "imports": {
    "@wakariyasu/session-status": "<location of this package>/dist/index.js",
    "@wakariyasu/session-status/lang/": "<location of this package>/dist/lang/",
    …
  }
}
</script>
<script type="module">import '@wakariyasu/session-status'</script>
```

A page that cannot use an import map provides every word in `labels` without `pack`; the package then imports no words module by name. Its other imports must then come as URLs, as in an ES module build of the package in which a CDN has replaced each name with a URL.

## What the page provides

- The names this package imports, resolved (see above): `vue`, `lucide/dist/esm/icons/`, `@wakariyasu/copy-selection`, `@wakariyasu/link-card` and `@wakariyasu/session-status/lang/`.
- `globalThis.wakariyasuPage = { lang, labels, pack }`, set by a script before the package.
  - `pack`: the code of the language pack whose words the package imports, as `@wakariyasu/session-status/lang/<pack>.js`. Absent for a language without a pack.
  - `labels`: the words to put over those of the pack (every word for a language without a pack).
- `<script type="application/json" id="data">`: the report.
- `<div id="app" lang="…"></div>`: empty; the package draws the page into it.

## Language files

`dist/lang/<code>.js` is a module whose default export is the words of `skills/session-status/lang/<code>/labels.json`, written when the package is built.
