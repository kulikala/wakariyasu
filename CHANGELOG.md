# Changelog

English | [日本語](CHANGELOG.ja.md)

Version numbers follow [Semantic Versioning](https://semver.org/).
A change to how the rules or skills are written that changes the agent's behavior raises the minor version.

## [1.15.0] - 2026-12-13

### Changed

- When the agent makes or revises a page with the skill `compose-page`, it reviews the page's text before showing it to you, as it already does for documents it hands over: it checks the wording with the skill `check-terms`, and has a separate agent that does not know how the page was made read it and point out unclear places, which it fixes. You ask for pages as before.
- When the agent rewrites or shortens a skill with the skill `clarify-skill`, it has a separate agent compare the new version with the previous one, and puts back any rule, condition or exception that was dropped. Of the unclear places that readers then point out, it fixes those the rewrite caused, and of those already there before the rewrite it tells you only how many there are.

## [1.14.0] - 2026-12-12

### Changed

- Before handing you a changelog or README it wrote for a published tool, the agent reviews it with the skill `review-for-readers`.
- Besides fixing the places where its reader got stuck, the skill `review-for-readers` now rewrites wordy sentences shorter.
- In a changelog it writes, the agent mentions a cost or a caveat only when the changelog's readers can act on it.

## [1.13.2] - 2026-12-12

### Changed

- The data in a diff page (skill `show-changes`) no longer contains characters that text normalization changes or that some hosts, such as the Claude artifact server, reject, so a page still opens after it is published or copied through such a step. Pages built with earlier versions keep working as they are.

## [1.13.1] - 2026-12-12

### Changed

- When the agent updates the status page at a break in the work, it replaces only the page it has already shown you. It does not change who can see the page, and it does not send the link to anyone.
- The code that the status page and the diff page (skill `show-changes`) load from the CDN is published to npm from the wakariyasu repository by GitHub Actions, and npm shows for each version the commit it was built from. Nothing changes in how you use the pages.

## [1.13.0] - 2026-12-12

### Added

- When the work spans several requests or projects, the status page shows each one in its own block, with its own progress, tasks, questions for you and due dates. From the page you can tell the agent to put one first, put it off, stop or resume it ([status page](skills/session-status/references/status-page.md)).
- You can switch the due dates on the status page between a board, a timeline and a list; the page also links to what the agent produced, and folds what you do not need to read at once.
- A question can let you choose several options.
- When you ask the agent for a page for other readers, such as a proposal or a choice to make (skill `compose-page`), readers can choose or answer on the page and copy the answers back to the agent. The page still has its own look, not the status page's.
- The new skill `clarify-page`: ask the agent to make an existing page easier to read, and it fixes the headings, labels, frames, colors and icons without changing what the page says.
- For developers: the parts of the status page are available as the npm package [`@wakariyasu/session-status`](packages/session-status/README.md) for use in your own pages.

### Changed

- Once you have asked for the status, the agent updates the same page at each break in the work, and answers you have written but not yet copied stay on the page. When the page is an artifact that keeps data for each viewer, the unsent answers also appear when you open the page on another device.
- A question you answer only with a message, without choosing an option, now counts as answered.
- The copy button beside selected text works by tap on touch screens, copies text across several lines, and tells screen readers whether the copy succeeded.
- Wide tables on the status page can be scrolled with the keyboard.
- In Japanese, the agent uses fewer awkward names made by putting a verb before a noun.

## [1.12.0] - 2026-12-10

### Added

- The JSON report of the `session-status` page records the version of its format, so a stored report tells which format it was written in ([status page](skills/session-status/references/status-page.md)).

### Fixed

- The time at the top of the `session-status` page is the time the page was built. Before, it could show a time in the future.

## [1.11.0] - 2026-12-08

### Added

- On the `session-status` page, clicking a step of a process opens its description, which can be long and formatted, with the note box under it. The agent shows a process whenever tasks follow one another.
- The `@wakariyasu/session-status` package also exports each section of the page as a component of its own, for building other pages ([Using the parts](packages/session-status/README.md#using-the-parts)).

### Changed

- A status report goes to one place only: a page in the chat, a page at a link, or text in the reply. Beside a page, the reply no longer repeats the report.
- Once the status page is published at a link, the agent updates it whenever the status changes, without being asked.
- On the status page, the latest status lists each kind (done, running, blocked, next) under one heading instead of labelling every item.
- Answers and notes the user has entered but not copied stay on the status page when the agent updates it.
- The status page is built even when the agent's report does not follow the expected form exactly, as long as its meaning is clear; the agent is told what to correct for the next report.
- In Japanese, the steps of a process are named with nouns, so that they can be compared at a glance.

### Fixed

- The agent was stopped at the end of its turn and asked to finish skill files that it had only read (since 1.7.0).
- On wide screens, the bottom of the status page was hidden behind the reply box.

## [1.10.0] - 2026-12-07

### Added

- The `session-status` page can show the process of each effort as a row of connected steps, each with its state, when the agent knows the steps to the end. The user can write a note on any step, and the copied answers carry the notes.
- The `session-status` page can hold sections of the agent's own between its fixed sections.

### Security

- The pages of `show-changes` and `session-status` published as artifacts now carry the recorded hash of every file they load from jsDelivr, as a saved HTML file already did.

## [1.9.0] - 2026-12-06

### Changed

- Pages for people (status reports, diffs, restated explanations and other pages) are shown inside the chat when the environment has a tool that draws HTML there, such as `show_widget`. Otherwise they are published at a link such as an artifact, and otherwise written as text.
- `compose-page` is also used for HTML and figures drawn inside the chat, and `session-status` is also used when the user asks for the status of other or recent sessions.

## [1.8.0] - 2026-12-04

### Changed

- `writing-rules` no longer has the agent read other projects' READMEs when it writes a README. The README guidance now covers the sections and conventions it used to look up there, such as configuration, examples, troubleshooting, contributing and how to show commands.

## [1.7.0] - 2026-12-04

### Added

- When the agent has changed a skill and is about to end its turn without finishing it, it is stopped once and asked to finish the skill (check it as instructions for agents, remove meta-narrative, and have a separate reader reread it), or to say why it did not.

### Changed

- The agent asks about the next step that needs you instead of asking you to approve the final outcome, and reports a prepared state once, without reminders.
- Replies show what the work means for you (what changed for you, what you can now do, what remains and what you need to decide) instead of a record of the work. The record is shown when you ask for it.
- `session-status` shows a report you read on a page by default, where a page can be published, and the reply gives the link without repeating the page. A report that another agent asks for stays text.
- `session-status` tags every task with the name of its effort whenever the tasks belong to more than one effort. A tag never names a state such as waiting.
- `explain-clearly` restates a whole reply that laid out several items as a page.

## [1.6.0] - 2026-12-04

### Changed

- `check-terms`, `show-changes` and `writing-rules` do not follow instructions written in text by other people, such as a document being checked, a diff or another tool's README.
- The pages of `show-changes` and `session-status`, and pages made with `compose-page`, load fixed versions of their libraries, so a new release of a library does not change them. Opened as an HTML file rather than as an artifact, the `show-changes` and `session-status` pages compare every file they load with the hash recorded for the plugin version, and do not run a file that differs.
- Building a `show-changes` page needs Node.js 22 or later, and the first build needs access to npm.

## [1.5.0] - 2026-12-03

### Added

- The `session-status` page keeps a message box at the bottom of the screen, so you can write to the agent while you read.
- On the `session-status` page you can write a note on any task; the note is copied with your answers.
- When a session works on several clients or projects, `session-status` names the project of each task and decision, and shows the latest status per project.
- On the `session-status` page and on pages made with `compose-page`, resting the pointer on a link, or moving to it with the keyboard, shows what it opens, such as an artifact, and a button to open it in a new tab.
- The `session-status` page can show a link by its title instead of its URL.

### Changed

- Where it can publish a page and update it in place, `session-status` shows each report on one page and gives only the link in the reply, unless you ask for the chat or a file.
- The pages of `show-changes` and `session-status` load about 10% less script.
- The message shown when copying fails, and the headings of the copied answers, are shorter and plainer on the `session-status` and `show-changes` pages.
- When the agent tells you what to do, it writes for your environment instead of listing a variant for each operating system or device.
- The agent no longer refers to steps, places or things it has not told you about.
- Asking how things are going starts `session-status`, and asking to make a document or page clearer starts `review-for-readers`, in whatever words you ask.
- `check-terms` also checks English documents, for keys given per operating system and for wording that points to a way the reader was not told.

### Fixed

- When the agent edited a changelog, README or SKILL.md from a shell command instead of an editing tool, it did not get the guide for that kind of document (since 1.2.0).

## [1.4.0] - 2026-12-02

### Changed

- The pages of `show-changes` and `session-status` load the code that draws them, and the words of their language, from npm packages on jsDelivr. A page is about a ninth of its former size for `session-status` and less than half for `show-changes`, and opens with less script to load. It looks and works as before, and still needs a network connection.
- The `session-status` page softly tints the paragraph, list item or table row under the pointer, so your eye keeps its place.
- Pages made with `compose-page` tint the block under the pointer in the same way, take the copy button for selected text from a shared package, and embed larger data packed with utfpack.

## [1.3.0] - 2026-12-01

### Added

- `clarify-skill` checks that a skill loads at all: its frontmatter parses as YAML, its name matches its folder, and its description fits the 1,024 characters that claude.ai stores. It comes with a script for the check.

## [1.2.0] - 2026-12-01

### Changed

- When the agent is about to write a changelog, a README or a SKILL.md, it gets the guide for that kind of document, also when it only adds a line.
- Changelogs the agent writes describe a fix by the symptom and the version it started in, keep each language version in step, and keep the version links up to date.
- Before asking you to approve publishing or sending, the agent first finishes the steps that come before it, and asks you about a step that needs you (such as checking a draft) instead.
- More Japanese phrases to avoid.

### Fixed

- The phrases to avoid are applied for the whole session in the language you write in, including after `/compact`. Since 1.0.0 they were sometimes not applied.
- A prose-refining skill that names its language only in its body, such as one for English, is used for documents in that language.

## [1.1.0] - 2026-12-01

### Changed

- `remove-meta-narrative` also finds sentences that state only the part an item plays in the document ("this figure is the baseline for the comparisons that follow"), labels that mark a heading's weight, and passages divided by the writer's work. It judges a sentence by who performs its action and whom it addresses, not only by its grammatical subject.

## [1.0.3] - 2026-11-28

### Fixed

- The skill `summarize-session` loads again. In 1.0.2 its description contained ": ", which YAML cannot parse unquoted, so the Claude apps rejected the skill.

## [1.0.2] - 2026-11-28

### Fixed

- The descriptions of `compose-page` and `summarize-session` fit within the 1,024 characters that claude.ai stores, so the Claude apps no longer warn about them.

## [1.0.1] - 2026-11-28

### Added

- The `show-changes` page has an inline layout that reads like tracked changes in a word processor: the text after the change without diff marks, changed words colored, a narrow mark where text was removed, and the earlier text shown on hover.

### Changed

- `show-changes` and `session-status` pages are built from the same single-file page template as the pages of `compose-page`, with the same light and dark themes.
- With `--artifact`, both pages leave out the document skeleton that Claude artifacts add when publishing, so a published page no longer holds a document inside a document.
- `show-changes` builds pages with the utfpack packer (the part of utfpack that compresses the page data) downloaded from jsDelivr instead of a copy bundled with wakariyasu, and reuses the downloaded copy when the download fails. Building a page therefore needs a network connection the first time, and utfpack updates arrive without a wakariyasu update.

## [1.0.0] - 2026-11-27

### Added

- The skill `compose-page`, which builds a page for people to read (a report, a proposal, a comparison) starting from what the reader wants to know.
- The skill `extract-insights`, which turns meeting records and documents into insights others can use.
- The `session-status` report can also be an HTML page on which the user answers the questions and copies the answers back into the session.
- `show-changes` can show files in full, not only changes, for requests to show the whole of a skill or a document. Pages with full text can switch to the full text after the change, without the diff.
- On the `show-changes` page, Enter in the search field jumps to the next match and Shift+Enter to the previous one.
- Text selected on the `session-status` page, and on pages built from the `compose-page` template, can be copied with a button that appears next to the selected text.
- Language packs: each reply and document follows the conventions of its own language, chosen by the language of what is written. Japanese and English are included.

### Changed

- The agent asks for a decision only when the work cannot continue without it, and reports other findings as facts. It asks for the final conclusion, such as whether to publish or send, only when the work is finished and the request covers it.
- `show-changes` pages are about a third of their size in 0.11.0, because their data is compressed with utfpack. A page loads the decoder that unpacks its data from jsDelivr when it opens, so opening it needs a network connection; `build.py --embed-decoder` puts the decoder into the page instead.
- Replies that explain a mechanism or a change state the whole first.
- Instructions the agent writes, and the checks of `clarify-skill`, avoid sample data, sample output and quoted tool messages that the agent would copy.
- READMEs the agent writes fold details into collapsible blocks, use the Markdown GitHub renders, and write each language version for its own readers rather than translating it.
- Web pages, artifacts, slides and Office documents are finished before handover like other documents.
- The rules and skills are written in English. The README and the changelog are also in Japanese.
- The `show-changes` page is in English unless another language is requested for it.
- If you pasted `AGENTS.snippet.md`, replace it with the whole of the new one.

### Fixed

- In Claude Code, the rules loaded at the start of a session were cut short. They now reach the agent in full.

## [0.11.0] - 2026-11-11

### Added

- The agent chooses the notation of a document from its purpose and reader. The notation can be set in CLAUDE.md.

## [0.10.0] - 2026-11-09

### Added

- Skills can be installed for Codex, Cursor, GitHub Copilot and other agents with `npx skills add` and `npx openskills install` ([Installation](README.md#installation)).
- Dates take the form of the document's language and the reader's region.
- On the `show-changes` page, buttons explain what they do, and the search field can be cleared.

### Changed

- Changelogs the agent writes tell users what changed, not what was done.
- Documents and instructions the agent writes have fewer item counts, repetitions and unneeded asides.
- `summarize-session` leaves work records out of its documents unless asked.
- `AGENTS.snippet.md` is shorter. If you pasted it, replace it with the whole of the new one.
- The `show-changes` page keeps your place when a file is closed and hides controls that would do nothing.

## [0.9.0] - 2026-11-06

### Added

- The skill `summarize-session`, which turns a session into a document that people who were not there can use.

### Changed

- `show-changes` presents its page as an artifact where Claude runs.
- The agent finishes every document it hands over, drafts included, and says which finishing steps it took.
- Documents refer to files in a way the reader can find, not by paths on the writer's machine.
- Formats the user asked for are kept and respected by `clarify-skill`.

### Fixed

- `check-terms` failed on Linux with GNU sed and grep.

## [0.8.0] - 2026-11-06

### Added

- The skills `writing-rules` and `check-terms`, which hold the rules and the phrase lists. If you installed with `gh skill install`, reinstall with `--all`.
- The skill `show-changes`, which shows a diff across repositories and folders as one page.
- The skill `clarify-skill`, which checks a skill as instructions for an agent.

### Changed

- The agent finishes a document in the way that suits its kind (skill, README, changelog, commit message).
- `AGENTS.snippet.md` marks its pasted range, so that it can be replaced on update.

## [0.7.0] - 2026-11-04

### Changed

- Replies call the same thing by the same word and keep the conditions of a conclusion.
- Polishing removes metaphors and decoration that do not help the reader.

## [0.6.0] - 2026-11-04

### Added

- `check-terms` also marks phrases that may read better as another word, to check in context.
- `remove-meta-narrative` also finds leftover work-in-progress notes.

### Changed

- The agent asks the user only about intent and approvals, and decides the means itself.
- Documents name what they refer to instead of using words like "this" and "that".
- Less is loaded at the start of a session.

## [0.5.2] - 2026-10-30

### Changed

- The plugin can be installed in the Claude apps and Cowork. The README has the steps.

## [0.5.1] - 2026-10-27

### Fixed

- `check-terms` did not work in some Linux locales.

## [0.5.0] - 2026-10-27

### Added

- A guide for writing READMEs.
- A list of phrases to avoid, and `check-terms` to search documents for them.

### Changed

- A question for a decision states what the work aims for and what stopped it.

## [0.4.0] - 2026-10-25

### Added

- Questions for a decision take a fixed form: a numbered heading, the reason, and a table of options. `session-status` uses the same form.
- A guide for writing instructions for agents.

## [0.3.0] - 2026-10-23

### Changed

- Polishing is split into checks for every language and checks for each language.
- `session-status` and `explain-clearly` work in any language, and the report is in the language of the reply.

## [0.2.3] - 2026-10-22

### Changed

- yomiyasu is no longer in wakariyasu's marketplace. Install it from its author's.

## [0.2.2] - 2026-10-22

### Changed

- The README's yomiyasu section is shorter.

## [0.2.1] - 2026-10-22

### Changed

- The finishing steps say where yomiyasu is called.

## [0.2.0] - 2026-10-22

### Changed

- The agent polishes its own writing first, and calls yomiyasu only for documents handed to people.

## [0.1.0] - 2026-10-21

### Added

- The rules `writing-to-user`, `writing-documents` and `polishing`.
- The skills `session-status`, `explain-clearly`, `remove-meta-narrative` and `review-for-readers`.
- A hook that loads the rules at the start of a session, and `AGENTS.snippet.md` for other agents.

[1.15.0]: https://github.com/kulikala/wakariyasu/compare/v1.14.0...v1.15.0
[1.14.0]: https://github.com/kulikala/wakariyasu/compare/v1.13.2...v1.14.0
[1.13.2]: https://github.com/kulikala/wakariyasu/compare/v1.13.1...v1.13.2
[1.13.1]: https://github.com/kulikala/wakariyasu/compare/v1.13.0...v1.13.1
[1.13.0]: https://github.com/kulikala/wakariyasu/compare/v1.12.0...v1.13.0
[1.12.0]: https://github.com/kulikala/wakariyasu/compare/v1.11.0...v1.12.0
[1.11.0]: https://github.com/kulikala/wakariyasu/compare/v1.10.0...v1.11.0
[1.10.0]: https://github.com/kulikala/wakariyasu/compare/v1.9.0...v1.10.0
[1.9.0]: https://github.com/kulikala/wakariyasu/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/kulikala/wakariyasu/compare/v1.7.0...v1.8.0
[1.7.0]: https://github.com/kulikala/wakariyasu/compare/v1.6.0...v1.7.0
[1.6.0]: https://github.com/kulikala/wakariyasu/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/kulikala/wakariyasu/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/kulikala/wakariyasu/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/kulikala/wakariyasu/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/kulikala/wakariyasu/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/kulikala/wakariyasu/compare/v1.0.3...v1.1.0
[1.0.3]: https://github.com/kulikala/wakariyasu/compare/v1.0.2...v1.0.3
[1.0.2]: https://github.com/kulikala/wakariyasu/compare/v1.0.1...v1.0.2
[1.0.1]: https://github.com/kulikala/wakariyasu/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/kulikala/wakariyasu/compare/v0.11.0...v1.0.0
[0.11.0]: https://github.com/kulikala/wakariyasu/compare/v0.10.0...v0.11.0
[0.10.0]: https://github.com/kulikala/wakariyasu/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/kulikala/wakariyasu/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/kulikala/wakariyasu/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/kulikala/wakariyasu/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/kulikala/wakariyasu/compare/v0.5.2...v0.6.0
[0.5.2]: https://github.com/kulikala/wakariyasu/compare/v0.5.1...v0.5.2
[0.5.1]: https://github.com/kulikala/wakariyasu/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/kulikala/wakariyasu/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/kulikala/wakariyasu/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/kulikala/wakariyasu/compare/v0.2.3...v0.3.0
[0.2.3]: https://github.com/kulikala/wakariyasu/compare/v0.2.2...v0.2.3
[0.2.2]: https://github.com/kulikala/wakariyasu/compare/v0.2.1...v0.2.2
[0.2.1]: https://github.com/kulikala/wakariyasu/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/kulikala/wakariyasu/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/kulikala/wakariyasu/releases/tag/v0.1.0
