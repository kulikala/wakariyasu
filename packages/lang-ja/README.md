# @wakariyasu/lang-ja

The Japanese words of the pages that [wakariyasu](https://github.com/kulikala/wakariyasu) builds with the skills `show-changes` and `session-status`. Each page loads the module for its own skill:

- `dist/show-changes.js`: the words of the show-changes page
- `dist/session-status.js`: the words of the session-status page

Each module's default export is an object of the words, keyed by the names in `skills/<skill>/lang/ja/labels.json` of the wakariyasu repository, which is where the words are written. The `build.py` of each skill names the module's URL on jsDelivr in the page it builds, for example:

```
https://cdn.jsdelivr.net/npm/@wakariyasu/lang-ja@0.1.0/dist/show-changes.js/+esm
```
