# @wakariyasu/session-status

Renders a session-status report page. The host page sets `globalThis.wakariyasuPage = { lang, labels }`, provides the report as `<script type="application/json" id="data">`, and has an empty `<div id="app" lang="..."></div>`. Importing this package mounts the app into `#app`.

The page contract: labels are the complete word table from `skills/session-status/lang/<code>/labels.json` (already translated and merged); the report JSON may contain `labels` overrides merged over `wakariyasuPage.labels`. Pure logic and components mirror `skills/session-status/scripts/template.html`.

Pages are produced by `skills/session-status/scripts/build.py`.
