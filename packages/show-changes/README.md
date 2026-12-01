# @wakariyasu/show-changes

Renders a show-changes diff review page. The host page sets `globalThis.wakariyasuPage = { lang, labels, decoder }`, provides the packed diff data as `<script type="text/plain" id="packed">`, and has an empty `<div id="app" lang="..."></div>`. Importing this package decodes the data and mounts the app into `#app`.

The page contract: labels are the complete word table from `skills/show-changes/lang/<code>/labels.json` (already translated and merged); the packed JSON may contain `labels` overrides merged over `wakariyasuPage.labels`. `decoder` is the URL of the utfpack decoder module; when `globalThis.utfpack` exists its `unpack` is used instead. Pure logic and components mirror the single-file template that `skills/show-changes/scripts/build.py` used to produce.

Pages are produced by `skills/show-changes/scripts/build.py`.
