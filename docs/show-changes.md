# How to modify show-changes

The page of the skill `show-changes` has two parts.

- `build.py` in `skills/show-changes/scripts/` collects the diff, packs the data and writes the page from `template.html`. The template has only the title, the markers for the data and the import map, the script that loads the package, and the empty `#app`.
- The package `@wakariyasu/show-changes` in `packages/show-changes/` draws the page. Its source is Vue components (`src/*.vue`, written with `<script setup lang="ts">`) and TypeScript modules (`src/*.ts`), built with Vite+ (`vp build`) into one module, `dist/index.js`. The types of what `build.py` hands over are in `src/globals.d.ts` and the data types in the source; change them together with `build.py`. The page loads the package from jsDelivr at the version named in `skills/show-changes/package.json`, which `dev/build` copies from `shared/package.json` (see "Library versions" in the [Development guide](development.md)).

`build.py` hands the package two things: `globalThis.wakariyasuPage = { lang, labels, decoder }` in a script before the package, and the packed data in `<script type="text/plain" id="packed">`. `labels` holds every word of the page in its language (the English words of `lang/en/labels.json` with the language's words over them), so the package holds no words. To add or change a word, change `lang/en/labels.json` and the `labels.json` of every other language (the test checks that the keys and the words in braces agree), and use the word in the package as `T('<key>')`. `dev/test-packages.py` checks that every key the package uses is in `lang/en/labels.json`.

How to build the package, check it in a browser before publishing, and publish it is in [Development guide](development.md) under "Page packages".

## Testing after a change

```sh
python3 -B dev/test-show-changes.py --repo <name> <location> <BASE> <TARGET> [--merge-base <name>] [--sample-dir <folder to save to>]
```

From two commits of the repository passed with `--repo`, `dev/test-show-changes.py` builds a diff-only page, a page that includes full text, and a page built with `--artifact`, and checks the HTML text of each. It verifies the following.

- A page built with `--artifact` starts with `<title>` and has no DOCTYPE, html, head or body tags and no charset or viewport meta. A page built without it is a complete document.
- The parts come in this order: title, import map (only without `--artifact`), `wakariyasuPage`, inline decoder (only with `--embed-decoder`), data string, the script that loads the package at the recorded version, `#app`.
- `wakariyasuPage` holds every word and the URL of the decoder module of the recorded utfpack version.
- The data is the packed string, as is, in a `<script type="text/plain" id="packed">` that the browser does not run, and it holds neither `</script` nor `<!--`, either of which would end the script early. In a page built without `--artifact`, the import map holds only `integrity` values, the hashes the browser checks before running a file. It holds one for each file in `scripts/integrity.json`, and one for the decoder module unless the decoder is embedded. utfpack is described under "Decisions and reasons".
- Data does not change when written out to JSON and read back.
- Mistakes fixed in the past have not happened again (`dev/test-show-changes.py` lists the mistakes it checks under `regressions` in its report).
- The state of the compared repository is the same before and after the test.
- A page can be built that mixes two-folder targets with unified diff targets (the forms `git diff`, `--no-prefix` and `diff -ru`). Targets containing bytes that cannot be read as UTF-8 and symbolic links can also be built.

The built page is received on standard output, and the two-folder targets are created in a temporary folder. The built page is saved only when `--sample-dir` (an existing writable folder) is passed. Building a page runs the `utfpack` command through npx, so the test needs Node.js 22 or later, and a network connection the first time npx fetches that version.

How a page behaves in a browser is checked by hand: after changing the package, build it and build pages with `--dev-package` (diff only, with full text, with `--artifact`, and of `--files` targets), then open them in any browser.

## Decisions and reasons

- The page and the code that draws it are separate, so the page is small and the code is cached by the browser across pages. `build.py` runs on the Python standard library, and the page can still be handed over as one file.
- The package keeps Vue, the Lucide icons, highlight.js and `@wakariyasu/copy-selection` out of its build and imports them by name. jsDelivr's `+esm` rewrites those imports to URLs of fixed versions, so the page needs no import map, which an artifact's page could not hold because it sits in a body.
- The icons come from `lucide`, one module per icon, drawn by the package's own `Icon.vue`, not from `@lucide/vue`. `@lucide/vue` imports Vue by itself, and when jsDelivr resolves its Vue to another version than the package's, the page runs two Vues and the icons do not render.
- No external stylesheets are loaded, because a place that shows the page (such as Claude artifacts) can block them, and the page specifies no font. The Tailwind CSS of the package is compiled when the package is built and put into the page as a `<style>` element by the package. The rules that switch to the dark colors stay outside CSS layers, because the artifact's document sets `color-scheme` outside layers.
- highlight.js is loaded as ESM with only the core, and the package loads only the languages of the files in the data, through dynamic imports with fixed names that jsDelivr rewrites like the other imports.
- The templates are compiled when the package is built, so the page uses Vue's runtime build without the template compiler and does not need `unsafe-eval` in the display site's CSP.
- The skill's `package.json` names an exact version of the package, so a page built by a version of the plugin always loads the code that matches its data and words. Publish the package to npm before releasing a plugin version that names it.
- The package names exact versions of its dependencies, so jsDelivr serves every page the same files. `scripts/integrity.json`, written by `dev/pin-page-scripts.py` after the package is published, holds the hash of each of those files. `build.py` puts the hash of the package's own module (`+esm` of the recorded version) on the `<script>` tag that loads it, and, without `--artifact`, all the hashes into the import map, so the browser does not run a file that differs from the recorded one. An artifact cannot hold an import map, so in an artifact only the package's own module is checked.
- The page data is compressed with [utfpack](https://github.com/kulikala/utfpack), which makes a page about a third of the size of the same data as plain JSON. `build.py` runs the npm package's `utfpack pack` command through `npx --yes utfpack@<version>`, with `--emit script`, and adds `--embed-decoder` when `build.py` was given it. It takes the packed string from the command's output, and with `--embed-decoder` also the decoder script. The page's module imports the decoder module (`dist/cdn/utfpack.mjs`) of the same version from jsDelivr and calls it as `await unpack(string)`. With `--embed-decoder`, the decoder is an inline script that defines the global `utfpack`, and the page loads nothing from the utfpack package.
- The utfpack version is recorded in `shared/package.json` with the other library versions, and `dev/pin-page-scripts.py` records the hash of its decoder module in `scripts/integrity.json` with the package's files. No code of utfpack is copied into the repository. A fixed version keeps every build running the same published code. An artifact's import statement cannot carry the hash.
- Only jsDelivr is used as the CDN. It is among the sources Claude artifacts allow loading from.
- Opening and closing is done with buttons and the page's own state, not `<details>` or in-page links (`#...`). Scripts that the display site injects can break the behavior of `<details>` and in-page links.
- File headings and `@@` lines are made sticky inside the scroll frame so that they stay at the top. The corners of a file's frame are rounded with `overflow: clip`, and `overflow: hidden` is not used, because `hidden` creates a scroll container and sticky stops working. For the same reason, the padding of the scroll frame (`#main`) is put on an inner element.
- The diff is made by git if git is available (`git diff --no-index` for two-folder targets), and by Python's difflib only when git is unavailable. difflib is slow on large files with many identical lines.
- Bytes that cannot be read as UTF-8 are kept in the form `\xNN`, not as the replacement character. With the replacement character, different bytes look like the same character, and a changed line would look unchanged.
- Search is not applied to the patch heading, the `@@` lines or the marks at the start of lines. What viewers look for is file names and the text of lines.
- Whitespace symbols are drawn with CSS (background and pseudo-elements), and the page's text is left as the original, because copying and searching then handle the original characters, not the symbols.
- Symbols are attached only to the changed range within a line, to a leading indent that differs from the paired line, to trailing whitespace on a changed line, and to zero-width characters that appear on any line (ZWSP and BOM). Marking all whitespace would fill even unchanged indentation with symbols. A trailing CR gets a symbol only when it changed, to avoid symbols on every changed line in CRLF files.
- "Ignore" under 「空白」 (whitespace) follows the same idea as `git diff -w`: lines that become identical when whitespace (including full-width spaces, tabs and a trailing CR) is removed are shown as unchanged lines. Added and deleted blank lines are kept. The diff is rebuilt inside the page, so only one set of data is needed.
- "Only added and changed files" keeps only files whose state is added or changed and whose content has a diff (including binary files). Permission-only changes, moves, copies, deletions, symbolic links and submodules are excluded because they are not targets whose file contents are read. Moves and copies are excluded even if their contents changed. On a page where every file would remain, the button is not shown, because a button that changes nothing when pressed confuses viewers.
- When the mouse is over a selected button, the selected button's color is made darker. If it were the same as the color over an unselected button, the appearance would not change after pressing until the mouse is released, and viewers would think they had not pressed it and press again.
- When a file is closed by pressing its heading, the next file's heading is scrolled to match the position the viewer was looking at. If you had scrolled partway through the closed file, staying at the same position after closing would show the middle of a later file. When the top of the closed file is on screen, no scrolling is done.
