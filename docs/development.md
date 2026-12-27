# Development guide

## Folder layout

```text
.claude-plugin/plugin.json       Plugin definition (name, version, skills location)
.claude-plugin/marketplace.json  Definition of the place to get the plugin from (the marketplace)
skills/<name>/SKILL.md           Body of a skill
skills/<name>/references/        References read only by that skill
skills/<name>/scripts/           Scripts that skill runs
skills/writing-rules/rules/      Rules (writing-to-user, writing-documents, polishing)
skills/writing-rules/references/ References the rules point to (questions for a decision, how to write instructions, how to write a README, how to write a changelog)
skills/writing-rules/lang/<language>/ Per-language additions (language packs; ja is Japanese, en is English): reply.md, documents.md, skills.md, and for tools labels.json and the generated asking-template.md
skills/writing-rules/scripts/    asking-skeleton (prints the decision question template of a language, or starts the labels file of a new one)
skills/session-status/lang/<code>/ labels.json (the words of the status page and report) and the generated reply-template.md
skills/show-changes/lang/<code>/ labels.json (the words of the diff page)
skills/*/scripts/labels.py       Reads, checks and starts a labels file; the same file in session-status, show-changes and writing-rules
skills/check-terms/lang/<code>/  For each language, the list of phrases the language does not use (terms.tsv) and the list of phrases to check in context (terms-caution.tsv)
skills/check-terms/scripts/      check-terms (searches documents for phrases) and terms-table (turns the lists into the table put into the hook and the language snippets)
tests/lang/<code>/terms-cases.txt   Examples that check-terms matches (deny) and examples it does not (allow)
tests/lang/<code>/caution-cases.txt Examples that check-terms prints marked "(check in context)" (flag) and examples it does not (allow)
tests/session-status-report.json A fictional report used by the test that builds the session-status page
hooks/                           Hooks that load the rules at the start of a session, give the index of language packs and filled templates, and ask the agent to finish the skills it changed (load-rules.sh, lang-index.sh)
AGENTS.snippet.md                The body of the rules to paste into agents other than Claude Code (made by dev/build)
dev/build                        Prints asking-template.md and reply-template.md from labels.json, and joins the rules and asking.md into AGENTS.snippet.md
dev/test                         Checks the repository's rules
dev/test-show-changes.py         Test to run after changing build.py and template.html of show-changes (docs/show-changes.md)
dev/test-session-status.py       Test to run after changing build.py, template.html or a labels.json of session-status (dev/test runs it)
dev/test-pagedb.py               Test to run after changing pagedb.py of session-status, which prepares the database documents of a published status page (dev/test runs it)
packages/                        The page packages published to npm: copy-selection, link-card, show-changes and session-status (see "Page packages")
dev/test-packages.py             Checks that shared/package.json and the package READMEs name the versions in packages/, that the compose-page template's version placeholders have versions, that the page templates keep their short form, and that the words the packages use exist (dev/test runs it)
dev/vite-lang-files.js           Writes the labels.json of show-changes and session-status into their packages as the modules dist/lang/<code>.js
dev/scoped-preflight.js          Vite plugin of the session-status build: writes src/preflight.scoped.css, Tailwind's reset of browser styles limited to elements with data-wk (the wk- parts), so the reset leaves the rest of a page alone
dev/check-lang-files.py          Checks the built (or, with --published, the published) language files against labels.json (dev/test runs it)
dev/pin-page-scripts.py          Records what the pages of show-changes and session-status load from jsDelivr (the import map, and the +esm modules for artifacts), with the hash of every file, in the skill's scripts/import-map.json
dev/update-pins.py               Before a release, decides the library versions of the pages and the compose-page template and records them in shared/package.json
shared/package.json              The exact library versions that the pages and the compose-page template load in a release; dev/build copies it into compose-page, show-changes and session-status
package.json                     The npm workspace of the page packages and their build tools
.github/workflows/test.yml       GitHub Actions configuration that runs dev/test on every push and pull request
.github/workflows/publish.yml    GitHub Actions configuration that publishes one page package to npm with provenance, run by hand (see "Page packages")
evals/                           Cases for claude plugin eval that measure whether skills are called
docs/                            Development guides
docs/agreements.md               Agreements with the author (written as skills/writing-rules/references/agreements.md says)
docs/viewpoints.md               The trouble each skill started from, and the viewpoint and the axis it gives; read before writing or reviewing a skill
CHANGELOG.md                     Changes for each version (CHANGELOG.ja.md is the Japanese version)
```

The hooks, `check-terms` and `terms-table` run with only `sh` and standard commands. `dev/test` also uses `git`. `dev/build` and `dev/test` also run `python3`, because the templates are printed by Python scripts.

`build.py`, which builds the page of the skill `show-changes`, runs on the Python 3 standard library. When it builds a page, it runs the `utfpack` command of the npm package through npx, so `dev/test-show-changes.py` needs Node.js 22 or later and, the first time, a network connection. How the page is built and the steps for changing it are in [How to modify show-changes](show-changes.md).

`build.py`, which builds the page of the skill `session-status`, and the scripts that print templates (`skeleton.py`, `asking-skeleton`) also run on the Python 3 standard library. The JSON report that an agent writes for `build.py` has a version, `SCHEMA_VERSION` in `build.py`, which the report gives as `schemaVersion`, so that a stored report tells which format it was written in. When a key of the report is added, removed or changes meaning, raise `SCHEMA_VERSION` and the number in `references/status-page.md` (the test checks that the two agree), and keep reading reports of the earlier versions. After changing `build.py`, `template.html` or a `labels.json`, run `python3 dev/test-session-status.py` (`dev/test` runs it too). The page itself is drawn by a package in `packages/` (see "Page packages"). The behavior of a page in a browser is not tested by a script: after changing a package, build a page with `--dev-package` and open it by hand in any browser.

## Changing the body

The rules and references are in the skill `writing-rules`, and the phrase lists and `check-terms` are in the skill `check-terms`; the other skills read from these two folders.
Even with a method that installs only the skill folders, such as `gh skill install`, `--all` installs all the skills side by side, so the other skills can read the two folders.

After changing a rule, a reference or a phrase list, rebuild the snippets with `dev/build`.

```sh
dev/build
```

The bodies of the rules and skills are written in two layers.

- Content that applies to writing in any language (how replies and documents are put together, writing so that the reader can tell what a word refers to, how to ask a question for a decision and so on) is written in English in the bodies of the rules, references and skills. It is composed in English, not translated.
- Content added only when writing in one language (the choice of notation, commas, how to check sentences in that language, that language's proofreading skill and so on) is written in that language in the language pack `skills/writing-rules/lang/<language>/`. The language code is the two letters of ISO 639-1.

A language pack file has one of the following fixed names. A file with nothing to add is not created. The rules and skills refer to a language pack by these names.

| File | Contents |
|---|---|
| `reply.md` | The register of replies to the user and the checks added when polishing a reply. Kept small, because the agent reads it before most replies |
| `documents.md` | The table of kinds of text and the choice of notation, the checks added when polishing a document, and the names readers expect (README sections, changelog subheadings). It also points to the list of phrases not to use and to external proofreading skills |
| `skills.md` | What to add for each skill (written in a section named after the skill) |
| `labels.json` | Words for tools only: the column names of decision questions and "(recommended)". The agent does not read it |
| `asking-template.md` | The decision question template with those words filled in. `dev/build` writes it; do not edit it by hand |

The fixed words of the two pages and of the status report are in the `lang/<code>/` folder of the skill that renders them: `labels.json` (every word of the page, with the same keys in every language, and with the English words in `lang/en/labels.json`), and for `session-status` also `reply-template.md`, the status report with its headings, column names and state words filled in (written by `dev/build`). The decision question words are in both `skills/writing-rules/lang/<code>/labels.json` and `skills/session-status/lang/<code>/labels.json`, because the page shows them; `dev/test` checks that the two agree.

There is no setting for the user to switch languages. A language pack is chosen for each thing the agent writes, by the language of that thing and not by the language of the conversation, so one turn can use two packs.

Claude Code shows the output of one SessionStart hook command inline only up to 10,000 characters; above that the agent gets a short preview and a note that the rest was saved to a file. `hooks/hooks.json` therefore runs `hooks/load-rules.sh` once per part (each rule, `asking.md`, the index), and `dev/test` fails if a command's output passes 9,500 characters. The hooks output the bodies of the rules and `asking.md`, and an index: the language packs (language codes, folder locations and file names), how to choose one, and where the filled templates are. It does not output the contents of a pack.

The list of phrases to avoid (`terms.tsv` of the `check-terms` skill) applies from the first sentence written in its language, and an instruction to read it is easy to skip and does not survive `/compact`, so a UserPromptSubmit hook prints it: when the user's message matches the `#detect:` line of a language's `terms.tsv` and not its `#nodetect:` line (for English, which also appears inside messages in other languages), the hook prints that list once per session, and the SessionStart hook resets the record so that it is printed again after `/compact` or `/clear`. Sessions in other languages do not carry the list.

An instruction to read the reference for a kind of document is just as easy to skip, so a PreToolUse hook adds the reference when the agent is about to write a file whose name tells its kind: `changelog.md` for a changelog or release notes (`CHANGELOG*`, `CHANGES*`, `HISTORY*`, `NEWS*`, `RELEASE_NOTES*`), `readme.md` for `README*`, `writing-instructions.md` for `SKILL.md`, `AGENTS.md` and `CLAUDE.md`, and `agreements.md` for a record of agreements (`agreements.md`). Each reference is given once per session, and again after `/compact` or `/clear`. Writing covers an editing tool, a shell command that writes the file, and saving or running a script that names the file and writes files; a command that only reads the file does not count. A reference that does not fit in the hook output, alone or together with the others for the same write, is given as its path.

Finishing a skill, a changelog or a README (rule `writing-documents.md`) is easy to skip when the change is part of other work, so the hooks make it hard to skip. A PostToolUse hook records each Markdown file written inside a skill (a folder, up to two levels above the file, that holds a `SKILL.md`) and each changelog or README, written in any of those ways. Invoking `compose-page` records a page in the same way, because a request that names only `compose-page` tends to leave the finishing of the page's text out. The Stop hook names the finishing steps for each kind. Invoking `review-for-readers` clears the record. When the agent is about to end its turn with files still recorded, a Stop hook stops it once and asks it to finish them or to say in its reply why it did not; the record is then cleared, so the agent is not stopped again for the same files.

Before writing a reply or a document, the agent reads `reply.md` or `documents.md` of the pack for the language of that text (and the section of `skills.md` for a skill it uses). To add a language, create a folder named with the language code under `lang/` and place files with the names above. The hooks, `dev/build` and `dev/test` count the folders under `lang/`, so they need no rewriting.

Headings, column names, state words and the words of the pages are not looked up by the agent. Tools fill them in:

- `build.py` of `session-status` and `show-changes` read `lang/<code>/labels.json` of their own skill, and `lang/en/labels.json` supplies the English words (`build.py` puts them into the template, which holds only an empty block).
- `skeleton.py` (session-status) and `asking-skeleton` (writing-rules) print the filled template for a language.
- For a language without a pack, `--init <code> -o <file>` writes the English words, the agent translates the values, and `--labels <file>` passes them to the same scripts. The scripts stop with a one-line message on an unknown key, a missing key and a dropped placeholder (`{n}`), and, when no file was given, with a message that names the `--init` command to run. With a language that has a pack, `--labels` changes single words.

After changing a `labels.json`, run `dev/build` to rewrite the templates and `AGENTS.snippet.md`, and `python3 dev/test-session-status.py` (and `dev/test-show-changes.py`, see [How to modify show-changes](show-changes.md)).

## Checking

```sh
dev/test
```

`dev/test` checks the following without calling a model.

- `AGENTS.snippet.md` matches the body, and no other skill has a file with the same name as a rule, a reference or a phrase list.
- The version is the same in `plugin.json`, `marketplace.json` and `CHANGELOG.md`.
- The marketplace (`marketplace.json`) lists only one plugin.
- For each skill, `SKILL.md` starts with frontmatter and has a `name` equal to the folder name and a `description`.
- The hook output contains the heading lines of the rules and `asking.md`, the folder location of each language pack, and the index of how to choose a pack and where the filled templates are, and does not contain the contents of the language packs.
- Language pack files have one of the fixed names, and every language folder with words for tools has a `labels.json`.
- `asking-template.md` and `reply-template.md` match what `labels.json` prints (`dev/build --check`), the copies of `labels.py` are the same file, the decision question words agree between `writing-rules` and `session-status`, `asking.md` uses the English words, and no agent-read file sends the agent to a template or a markdown table for words (`conventions.md`, `pack_labels`, `DEFAULT_LABELS`).
- `dev/test-session-status.py` passes: the labels of each language, the words of a language without a pack, and the skeleton.
- When a rule, reference, language pack or skill refers by name to a section of another rule or reference (in English bodies in the form ``the "<heading>" section of `x.md` ``, in Japanese bodies in the form ``（`x.md`）の「<見出し>」の節``), the named heading exists in the rule or reference it refers to.
- The files in the repository that the README links to exist.
- `check-terms` matches and does not match as the examples in `tests/lang/<code>/terms-cases.txt` say, for each language.
- `check-terms` prints marked "(check in context)" as the examples in `tests/lang/<code>/caution-cases.txt` say, for each language, and does not make the exit code 1.
- The Japanese language pack, the SKILL.md of `check-terms`, the README and the guide contain no phrases Japanese does not use.
- There is no `bin/` at the top level. With a `bin/`, claude.ai and Cowork (the feature of the Claude desktop app for handing over work in bulk) do not accept the whole plugin. Development scripts are placed in `dev/`.
- Line endings and whitespace match the `.editorconfig` settings (files registered in git are checked).

The format of the plugin definition is also checked by Claude Code's validation.

```sh
claude plugin validate .
```

## Measuring whether skills are called

The cases in `evals/` measure with `claude plugin eval` whether a skill is called for a given way of asking.
It calls a model, so it costs money. Run it locally when needed.

```sh
claude plugin eval . --model sonnet --allow-tools Write Edit --no-publish --max-cost-usd 5
```

| Case | How it asks | What it checks |
|---|---|---|
| `status-ja` | 「現状は？」 ("Where do things stand?") | `session-status` is called |
| `status-en` | "What's the status? What's done and what's left?" | `session-status` is called, and no Japanese is mixed into the reply |
| `document-ja` | Has the agent write a procedure `setup.md` | `setup.md` is created, `remove-meta-narrative` is called, and no sentence about the document itself remains |
| `parts-ja` | Asks for a page where the reader chooses an agenda item, without naming a part | `compose-page` is called, `agenda.html` is created, and it uses `wk-decisions` |
| `clarify-ja` | Gives a plain hand-made HTML page and asks to make it easier to understand | `clarify-page` is called |
| `clarify-ui-text-ja` | Gives a few odd UI strings and asks to make the labels clearer | `clarify-ui-text` is called |
| `clarify-uiux-ja` | Gives a small app screen that does not show whether an action worked and asks to improve its UI/UX | `clarify-uiux` is called |
| `clarify-material-ja` | Says that material is all text and asks to make it thoroughly clear | `clarify-material` is called |
| `efforts-ja` | Gives two separate lines of work and asks for the status as a page | the report JSON has two entries in `efforts` (judged by a model) |
| `continue-ja` | Has asked for the status earlier and now gives a small task | the status is updated at a break of the work without being asked again (judged by a model) |
| `answers-ja` | Pastes the answers copied from the status page | the agent goes on with the chosen option and the message, without asking again (judged by a model) |

That no Japanese is mixed in is checked with a regular expression of kana and kanji.

By default it runs two ways, with the plugin installed and without, and compares them. To check quickly with only one way, add `--runs 1 --ablation none`. Results go to `evals/results/` (not registered in git).

## Page packages

The pages of `show-changes` and `session-status` are drawn by npm packages that the pages load from jsDelivr, and `compose-page`'s template loads the copy button and the link card from two of them:

| Package | Folder | Used by |
|---|---|---|
| `@wakariyasu/copy-selection` | `packages/copy-selection/` | the two page packages, and the template `skills/compose-page/assets/single-file-page.html` |
| `@wakariyasu/link-card` | `packages/link-card/` | `session-status`, and the template `skills/compose-page/assets/single-file-page.html` |
| `@wakariyasu/show-changes` | `packages/show-changes/` | `skills/show-changes/scripts/build.py` |
| `@wakariyasu/session-status` | `packages/session-status/` | `skills/session-status/scripts/build.py` |

Working on the packages needs Node.js 22.18 or later, which runs the TypeScript tests directly. Of the skills, only `show-changes` needs Node.js, to build a page. The packages are written in TypeScript (`.ts`, and `<script setup lang="ts">` in the Vue components). The workspace at the repository root holds the build tools (Vite+, the Vue plugin, Tailwind CSS, TypeScript and vue-tsc), and `tsconfig.base.json` the shared compiler settings. Install them from the lock file, then build and test every package:

```sh
npm ci
npm run build
npm run typecheck
npm test
```

Each package builds into `dist/index.js`, which git does not track; publishing builds it again and copies the repository's `LICENSE` into the package (`prepack`), so the license is written in one place. Vue, the Lucide icons, highlight.js, utfpack and the `@wakariyasu/` packages stay outside the build; the package imports them by name, and the page's import map resolves each name to a file of a fixed version.

To check a change in a browser before publishing, serve the repository over HTTP with CORS allowed (the page and the packages may come from different ports), and build a page with `--dev-package <URL of packages/>`. Its import map then resolves the `@wakariyasu/` names to the local builds, and the other names to the same files on jsDelivr as a published page, at the versions in the local package's `package.json`. Compare it with a page built from the published version and the same data (`--data` with a JSON written by `--json-out`).

The two page packages also carry the words of each language that has a pack, as the module `dist/lang/<code>.js`, written from the skill's `labels.json` when the package is built; the package imports the module of the page's language by name. A changed or added language pack therefore reaches the pages with the next version of the package.

Publishing goes through GitHub Actions. Each package needs, once, a trusted publisher on npmjs.com that lets the workflow publish it: an owner of the `@wakariyasu` scope opens the package's settings on npmjs.com, chooses GitHub Actions under Trusted publishing, and enters the GitHub user `kulikala`, the repository `wakariyasu` and the workflow file `publish.yml`, and leaves the environment empty and both Allowed actions unchecked: the workflow only stages a version, which a maintainer then approves. A package that is not yet on npm has no settings page, so its first version is published from a local `npm publish` by an owner of the scope, and the trusted publisher is added after it; that first version carries no provenance.

The version in a page package's `package.json` and the entry for that package in `shared/package.json` must be the same (`dev/test-packages.py` checks it). To publish a changed package:

1. Raise the versions. When the libraries should move too, run `python3 dev/update-pins.py`, which raises them and runs `dev/build` (see "Library versions" below). Otherwise raise `version` in the package's `package.json`, and the entry for the package in `shared/package.json` to the same value, then run `dev/build` to copy `shared/package.json` into the skills. Write every version in `dependencies` as an exact version, not a range. The import map resolves each library to the version in the published package's `dependencies`, which needs an exact version to name one file. When a package that uses `copy-selection` or `link-card` needs a change in it, raise that dependency to the new version.
2. Run `npm pack --dry-run` in the package's folder and check that the package holds only `dist/` (with `lang/<code>.js` for the page packages), `package.json`, `README.md` and `LICENSE`.
3. Commit the raised versions and push them to `main`. `dev/test`, and with it the workflow `test.yml`, then fails on `main` until step 5 records the new versions and their hashes in the import maps; that is expected. Publish each changed package in two parts. First run the workflow `.github/workflows/publish.yml` on `main`, from the Actions tab of the GitHub repository or with `gh workflow run publish.yml -f package=<package> -f dry-run=false`. The workflow builds, type-checks and tests the workspace, refuses a version that npm already has, and stages the version on npm through trusted publishing (`npm stage publish`): no npm token is stored anywhere, and npm records the commit and the workflow run that built the version (provenance). The workflow's input `dry-run` is checked by default and then only builds and packs, showing the package's contents; uncheck it, or pass `dry-run=false`, to stage. Then an owner of the `@wakariyasu` scope approves the staged version, which publishes it: on npmjs.com under the account's settings, Staged packages, or with `npm stage approve <stage-id>` (the workflow's log and `npm stage list <package>` show the id). Both ask for two-factor authentication. Publish in the order of the table above, `copy-selection` and `link-card` first, because `show-changes` and `session-status` name them as dependencies.
4. Check that `https://cdn.jsdelivr.net/npm/<package>@<version>/dist/index.js` returns the module, run `python3 dev/check-lang-files.py --published` to compare the published language files with `labels.json`, build a page with the published versions, and open it. jsDelivr may answer 404 for a short while after a package is first published; check again after a few minutes.
5. For `show-changes` and `session-status`, run `python3 dev/pin-page-scripts.py <show-changes|session-status>`. The script reads the dependencies of the published package, resolves every name the package imports to a file of that exact version, follows every import from those files and the package's language modules, and writes the import map with the hash of each file to `skills/<skill>/scripts/import-map.json`. It also records the package's `+esm` module and the hash of every module that module imports, for pages built with `--artifact`, which cannot use an import map ([show-changes](show-changes.md) gives the reason). `build.py` puts the import map into a page saved as an HTML file, and the `+esm` module with the hashes recorded for it into a page built with `--artifact`, so the browser does not run a file that differs from the recorded one. `build.py` stops when `import-map.json` records another version than the skill's `package.json`; run this step again then. For `show-changes`, the import map also resolves the utfpack decoder module of the recorded utfpack version. Commit `import-map.json` together with the raised versions.
6. Then release a plugin version whose `shared/package.json` names the new package version (see "Raising the version and publishing"). A plugin version that names an unpublished package builds pages that do not open.

### Library versions

The pages and the `compose-page` template load exact versions of their libraries, so a release keeps the versions it was checked with. Before a release, `python3 dev/update-pins.py` decides the versions and records them:

- in the `dependencies` of the page packages, the latest version on npm. It raises a page package's own version when its dependencies changed and npm already has its current version (the script asks npm, so it needs network access);
- in `shared/package.json`:
  - the `@wakariyasu/` packages at the versions in `packages/`, and utfpack at its latest version;
  - `@lucide/vue` and `@tailwindcss/browser` at the latest version within the major version already recorded in `shared/package.json`;
  - Vue at the version that the `@lucide/vue` recorded in the same run imports, so that a page made from the template and its icons share one Vue;
  - `lucide` and `marked` at the versions in the `dependencies` of `packages/session-status/package.json`, because the template loads the `wk-` parts of `session-status`, which import those two libraries.

`dev/build` copies `shared/package.json` into `compose-page`, `show-changes` and `session-status` as `package.json`, because an installation receives only the skill folders, and `dev/build --check` (run by `dev/test`) fails when a copy differs. `build.py` reads the versions of its package and of utfpack from the copy, and `skills/compose-page/scripts/page-template` fills the template's version placeholders from it.

After recording, `dev/update-pins.py` runs `dev/build` and `npm install`, and prints the steps that stay manual: building and testing, checking the pages in a browser, publishing the changed packages and recording their hashes (steps 3 to 5 of publishing a changed package, above), and releasing the plugin. `--dry-run` prints the changes without making them. Every run also asks the npm advisory database whether each recorded library version has a known vulnerability and, for a version that would change, whether the new version is free of it; when it finds none, keeping the recorded versions in a release leaves no known vulnerability. The list of changes marks each move to a new major version, so that its release notes can be read before taking it. `dev/test-packages.py` checks that the packages' READMEs and `shared/package.json` name the versions in `packages/`, and that every version placeholder of the template has a version. The `compose-page` template carries no hashes: the agent writes each page from it, so the exact versions alone keep the files a page loads the same.

## Raising the version and publishing

When the release names a new version of a page package, publish that package and record its hashes first ("Page packages" above), then follow these steps.

1. Write a section for the new version in `CHANGELOG.md` (and in `CHANGELOG.ja.md`), following `skills/writing-rules/references/changelog.md`. A change that alters the agent's behavior raises the minor version; a change only to the README or checks raises the patch version.
2. Set `version` in `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` to the same value.
3. Pass `dev/test` and `claude plugin validate .`. When the release names a new version of a page package, `dev/test` passes only after that package is published and its hashes are recorded (steps 3 to 5 of publishing a changed package).
4. Commit, tag the commit as `v<version>` with an annotated tag whose message is the tag name (`git tag -a v<version> -m v<version>`), and push. Create a release with the same tag on GitHub (for example with `gh release create`), and put the new version's section of `CHANGELOG.md` in its body.

People who have it installed run `/plugin marketplace update wakariyasu` and then `/plugin update wakariyasu@wakariyasu` to switch to the new version. Claude Code copies a plugin for each version and loads from that copy, so a changed body is not loaded unless the version is raised.
