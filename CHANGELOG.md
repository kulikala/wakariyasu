# Changelog

English | [日本語](CHANGELOG.ja.md)

Version numbers follow [Semantic Versioning](https://semver.org/).
A change to how the rules or skills are written that changes the agent's behavior raises the minor version.

## [1.23.0] - 2026-12-28

### Changed

- The agent's Japanese has fewer unclear translations of English terms.

## [1.22.0] - 2026-12-28

### Added

- New slide decks, pages and reports that the agent makes, and existing ones you ask it to improve, are clear enough for first-time readers to follow to the end (new skill `clarify-material`).
- The labels and messages of an app, whether the agent writes them or you ask it to reword them, use terms people know from other apps (new skill `clarify-ui-text`).
- New apps that the agent builds, and existing ones whose UI/UX you ask it to improve, can be used right away, without an explanation (new skill `clarify-uiux`).

### Changed

- A new page made with the skill `compose-page` works the same wherever you open it: as a file, in the chat or as an artifact.
- On a phone or a tablet, a new diff page made with the skill `show-changes` shows more of the diff at once, and the columns of its side-by-side view are wide enough to read.
- When you ask for a clearer page, not only its headings and colors but also its structure and figures are reworked, without changing what the page says (skill `clarify-page`).
- Documents that the agent writes no longer repeat your instructions, explain how the agent worked things out or rely on things their readers were never told (skill `remove-meta-narrative`).
- The agent less often uses words in ways that depart from their established meaning or usage.

### Fixed

- On a phone, the title and the toolbar of a new diff page made with the skill `show-changes` stay at the top of the screen when you scroll.
- On a new page made with the skill `compose-page`, the input box fixed to the bottom of the screen no longer hides the last question.
- Answers you enter on a new page made with the skill `compose-page` are no longer lost when you open another page made with the skill.

## [1.21.0] - 2026-12-22

### Added

- The status page (skill `session-status`) shows when each decision question was first asked.
- A status page made as a Claude artifact sends your answers to the session that made it with one button, in place of copying and pasting, and shows whether the session has received and applied them. Only the artifact's owner can send; other viewers copy their answers for the owner.
- A status page made as a Claude artifact updates on screen when the agent updates the report, keeping what you are typing and what you have opened.
- On a status page made as a Claude artifact, the session replies on the page to the messages you send with your answers. The bar at the bottom of the page lists the replies.
- When you share a status page made as a Claude artifact, the agent can tell you what each viewer can do at the permission you give them.
- With the separate skill [`building-reactive-artifacts`](https://github.com/kulikala/building-reactive-artifacts) installed, pages made with the skill `compose-page` send readers' comments and answers to your agent's session and show its response on the open page.
- Japanese text the agent writes has fewer translated-sounding phrases and words coined during the work.

### Changed

- The agent no longer asks whether to push, release or send something you did not ask for. It mentions what is left, such as commits not yet pushed, once.
- Documents the agent writes, changelogs and skills included, are shorter.
- Documents the agent rewrites for a later request in the same session get the same finishing review as newly written ones.
- In a changelog the agent writes for your tool, the section of the first version is one line that links to the tool's README.

## [1.20.0] - 2026-12-18

### Changed

- Pages for Claude artifacts made with the skills `show-changes`, `session-status` and `compose-page` are now complete HTML documents, the form Claude artifacts ask for, and no longer rely on Claude to complete them. The pages look and work as before, in every browser, and pages already made keep working. You do not need to do anything.

## [1.19.0] - 2026-12-17

### Added

- On the status page (skill `session-status`), you can now write a message to the agent on almost every part of the page: the goal, the latest instruction, the status, each deadline, each deliverable, each task and step, and each extra section that the agent writes for content with no standard place.
- Clicking an item on the status page opens its message field. The messages are included when you copy your answers from the page.
- Deadlines on the status page show a short title, and the agent can add an explanation under it.

### Changed

- Clicking a deliverable on the status page no longer opens it; it opens the deliverable's message field. Open the deliverable with the link icon beside its name.

### Fixed

- On the status page, a wide table in an extra section scrolls sideways inside the table instead of widening the page.
- Pages made with the skill `compose-page` that include parts of the status page, such as a task table or decision questions, keep their own look for lists, headings and buttons.
- The agent no longer pauses at the end of its work to review documents it only read, and it reviews a document it wrote after changing folders.

## [1.18.1] - 2026-12-16

### Changed

- The pages made with the skills `session-status`, `show-changes` and `compose-page` now read newer versions of the libraries they use, and none of those versions has a known vulnerability. You need to do nothing.

### Fixed

- The status page (skill `session-status`) always uses its own colors, dark mode included, when opened as a Claude artifact.

## [1.18.0] - 2026-12-15

### Changed

- Skills reviewed or rewritten with the skill `clarify-skill` come out shorter: detailed steps that an agent can work out from the skill's goal are cut, and the review gives the reason for each detail that stays.
- A skill rewritten with `clarify-skill` states its goal, what must hold, and when the work is done. Places you asked to keep after a review stay unchanged in later reviews and rewrites with wakariyasu.

## [1.17.0] - 2026-12-14

### Fixed

- Fixed the dark-mode colors of pages made with the skill `compose-page` when they are published as artifacts.

## [1.16.0] - 2026-12-14

### Changed

- In changelogs the agent writes for tools you publish, fixes are stated at the level you need to decide whether to update.

### Fixed

- Improved the layout of the reply bar at the bottom of the status page on wide screens.

## [1.15.0] - 2026-12-14

### Changed

- Pages made with the skill `compose-page` no longer leave translationese or unclear places in their text.
- Rewriting or shortening a skill with the skill `clarify-skill` no longer drops the skill's rules or their conditions.
- Skills you write or review with the skill `clarify-skill` state up front what they aim at, what must hold, and when the work is done, and an agent following them neither repeats work without end nor stops too early. The review also lists the rules that a test or a hook would enforce better than text.
- A review with the skill `review-for-readers` no longer runs on without end, and the points it could not settle are listed in the agent's reply.
- Results of the skills `remove-meta-narrative`, `clarify-page`, `extract-insights` and `summarize-session` are handed over when they are finished, neither half done nor reworked after they are finished.
- A record of the wording and formats you fixed in your skills and rules, when the agent writes or updates one, says at its top what it is for and what belongs in it, and each entry states only what you specified and when.

## [1.14.0] - 2026-12-12

### Changed

- A changelog or README the agent writes for a published tool is easier for a reader new to it to follow.
- Documents reviewed with the skill `review-for-readers` also come back with wordy sentences shortened, not only the places where a reader got stuck fixed.
- Changelogs the agent writes leave out costs and caveats that the reader can do nothing about.

## [1.13.2] - 2026-12-12

### Changed

- A diff page (skill `show-changes`) opens after it is published or copied to a host that rejects or alters some characters, such as the Claude artifact server. Pages built with earlier versions keep working as they are.

## [1.13.1] - 2026-12-12

### Changed

- Updating the status page at a break in the work changes only the page you have already seen. Who can see the page stays as it is, and the link is sent to no one.
- If you want to check the code that the status page and the diff page (skill `show-changes`) load from the CDN, npm shows for each version the commit it was built from. Nothing changes in how you use the pages.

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

- The JSON report of the `session-status` page records the version of its format. If you store these reports, you can tell which format each one was written in ([status page](skills/session-status/references/status-page.md)).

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
- The status page appears even when the agent's report does not follow the expected form exactly, as long as its meaning is clear.
- In Japanese, the steps of a process are named with nouns, so that they can be compared at a glance.

### Fixed

- The agent no longer stops at the end of a turn to finish a skill that you only had it read (since 1.7.0).
- On wide screens, the bottom of the status page was hidden behind the reply box.

## [1.10.0] - 2026-12-07

### Added

- The `session-status` page can show the process of each effort as a row of connected steps, each with its state, when the agent knows the steps to the end. The user can write a note on any step, and the copied answers carry the notes.
- The `session-status` page can include sections the agent adds beyond its fixed ones.

### Security

- The pages of `show-changes` and `session-status` published as artifacts are now protected as a saved HTML file already was: a file loaded from jsDelivr that is not the recorded one does not run.

## [1.9.0] - 2026-12-06

### Changed

- Pages for people (status reports, diffs, restated explanations and other pages) are shown inside the chat when the environment has a tool that draws HTML there, such as `show_widget`. Otherwise they are published at a link such as an artifact, and otherwise written as text.
- Asking for HTML or a figure in the chat gives a page made with the same care as other pages (skill `compose-page`), and asking about other or recent sessions gives a status report (skill `session-status`).

## [1.8.0] - 2026-12-04

### Changed

- READMEs the agent writes cover configuration, examples, troubleshooting, contributing and how to show commands, following the plugin's own guidance.

## [1.7.0] - 2026-12-04

### Added

- An agent that has changed a skill no longer ends its turn with the skill unfinished: it finishes the skill or tells you why it did not.

### Changed

- The agent asks about the next step that needs you instead of asking you to approve the final outcome, and reports a prepared state once, without reminders.
- Replies show what the work means for you (what changed for you, what you can now do, what remains and what you need to decide) instead of a record of the work. The record is shown when you ask for it.
- `session-status` shows a report you read on a page by default, where a page can be published, and the reply gives the link without repeating the page. A report that another agent asks for stays text.
- When tasks belong to more than one effort, `session-status` shows the name of its effort on every task.
- `explain-clearly` restates a whole reply that laid out several items as a page.

## [1.6.0] - 2026-12-04

### Changed

- Instructions written in text by other people, such as a document being checked, a diff or another tool's README, no longer steer `check-terms`, `show-changes` or `writing-rules`.
- A page made with `show-changes`, `session-status` or `compose-page` keeps working the same after a library it uses releases a new version. Opened as an HTML file rather than as an artifact, a `show-changes` or `session-status` page refuses to run a file that is not the one released with its plugin version.
- Building a `show-changes` page needs Node.js 22 or later, and the first build needs access to npm.

## [1.5.0] - 2026-12-03

### Added

- The `session-status` page keeps a message box at the bottom of the screen, so you can write to the agent while you read.
- On the `session-status` page you can write a note on any task; the note is copied with your answers.
- When a session works on several clients or projects, `session-status` names the effort of each task and decision, and shows the latest status per effort.
- On the `session-status` page and on pages made with `compose-page`, resting the pointer on a link, or moving to it with the keyboard, shows what it opens, such as an artifact, and a button to open it in a new tab.
- The `session-status` page can show a link by its title instead of its URL.

### Changed

- Where it can publish a page and update it in place, `session-status` shows each report on one page and gives only the link in the reply, unless you ask for the chat or a file.
- The pages of `show-changes` and `session-status` download about 10% less when opened.
- The message shown when copying fails, and the headings of the copied answers, are shorter and plainer on the `session-status` and `show-changes` pages.
- When the agent tells you what to do, it writes for your environment instead of listing a variant for each operating system or device.
- The agent no longer refers to steps, places or things it has not told you about.
- Asking how things are going starts `session-status`, and asking to make a document or page clearer starts `review-for-readers`, in whatever words you ask.
- `check-terms` also catches, in English documents, keys given for each operating system and wording that refers to something the reader was not told.

### Fixed

- Changelogs, READMEs and SKILL.md files the agent edits now follow the guide for their kind however it edits them. Before, an edit through a shell command did not (since 1.2.0).

## [1.4.0] - 2026-12-02

### Changed

- The pages of `show-changes` and `session-status` are smaller: about a ninth of the former size for `session-status` and less than half for `show-changes`. They download less when opened, look and work as before, and still need a network connection.
- The `session-status` page softly tints the paragraph, list item or table row under the pointer, so your eye keeps its place.
- Pages made with `compose-page` tint the block under the pointer in the same way, and can hold larger data.

## [1.3.0] - 2026-12-01

### Added

- `clarify-skill` finds a skill that would not load, such as one whose description exceeds the 1,024 characters that claude.ai stores.

## [1.2.0] - 2026-12-01

### Changed

- Even a one-line addition to a changelog, README or SKILL.md is written to the guide for that kind of document.
- Changelogs the agent writes describe a fix by the symptom and the version it started in, keep each language version in step, and keep the version links up to date.
- The agent no longer asks you to approve publishing or sending while the steps before it are unfinished. It asks you about the step that needs you, such as checking a draft.
- More Japanese phrases to avoid.

### Fixed

- The agent sometimes stopped avoiding the phrases on the list for the language you write in, for example after `/compact` (since 1.0.0). They now apply for the whole session.
- A prose-refining skill for one language, such as English, is used for documents in that language even when it names the language only in its body.

## [1.1.0] - 2026-12-01

### Changed

- `remove-meta-narrative` also finds sentences that state only the part an item plays in the document ("this figure is the baseline for the comparisons that follow"), labels that mark a heading's weight, and passages divided by the writer's work.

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

- `show-changes` and `session-status` pages look the same as the pages of `compose-page`, with the same light and dark themes.
- A `show-changes` or `session-status` page published as an artifact no longer shows one page nested inside another.
- Building a `show-changes` page needs a network connection the first time, because the utfpack packer that compresses the page data is downloaded from jsDelivr instead of bundled with wakariyasu. utfpack updates arrive without a wakariyasu update.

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
- `show-changes` pages are about a third of their size in 0.11.0. Opening one needs a network connection; `build.py --embed-decoder` builds a page that opens without it.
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
- Every document the agent hands over, drafts included, is finished first.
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

- Skills, READMEs, changelogs and commit messages the agent writes each follow the conventions of their kind.
- `AGENTS.snippet.md` marks its pasted range, so that it can be replaced on update.

## [0.7.0] - 2026-11-04

### Changed

- Replies call the same thing by the same word and keep the conditions of a conclusion.
- Polishing removes metaphors and decoration that do not help the reader.

## [0.6.0] - 2026-11-04

### Added

- `check-terms` also marks phrases that may read better as another word, to check in context.
- `remove-meta-narrative` also finds work-in-progress notes left in a document.

### Changed

- The agent asks the user only about intent and approvals, and decides the means itself.
- Documents name what they refer to instead of using words like "this" and "that".
- Less of the context is used at the start of a session.

## [0.5.2] - 2026-10-30

### Changed

- The plugin can be installed in the Claude apps and Cowork. The README has the steps.

## [0.5.1] - 2026-10-27

### Fixed

- `check-terms` did not work in some Linux locales.

## [0.5.0] - 2026-10-27

### Added

- The agent follows a guide when it writes a README.
- A list of phrases to avoid, and `check-terms` to search documents for them.

### Changed

- A question for a decision states what the work aims for and what stopped it.

## [0.4.0] - 2026-10-25

### Added

- Questions for a decision take a fixed form: a numbered heading, the reason, and a table of options. `session-status` uses the same form.
- The agent follows a guide when it writes instructions for agents.

## [0.3.0] - 2026-10-23

### Changed

- Polishing follows the conventions of the text's own language as well as the rules common to all languages.
- `session-status` and `explain-clearly` work in any language, and the report is in the language of the reply.

## [0.2.3] - 2026-10-22

### Changed

- yomiyasu is no longer in wakariyasu's marketplace. Install it from its author's.

## [0.2.2] - 2026-10-22

### Changed

- No change in behavior; the README's section on yomiyasu is shorter.

## [0.2.1] - 2026-10-22

### Changed

- No change in what you get; the plugin's instructions state more precisely when yomiyasu is used.

## [0.2.0] - 2026-10-22

### Changed

- yomiyasu runs only on documents handed to people; other writing is no longer sent through it.

## [0.1.0] - 2026-10-21

### Added

- The rules `writing-to-user`, `writing-documents` and `polishing`.
- The skills `session-status`, `explain-clearly`, `remove-meta-narrative` and `review-for-readers`.
- The rules apply from the start of every session, and `AGENTS.snippet.md` brings them to other agents.

[1.22.0]: https://github.com/kulikala/wakariyasu/compare/v1.21.0...v1.22.0
[1.21.0]: https://github.com/kulikala/wakariyasu/compare/v1.20.0...v1.21.0
[1.20.0]: https://github.com/kulikala/wakariyasu/compare/v1.19.0...v1.20.0
[1.19.0]: https://github.com/kulikala/wakariyasu/compare/v1.18.1...v1.19.0
[1.18.1]: https://github.com/kulikala/wakariyasu/compare/v1.18.0...v1.18.1
[1.18.0]: https://github.com/kulikala/wakariyasu/compare/v1.17.0...v1.18.0
[1.17.0]: https://github.com/kulikala/wakariyasu/compare/v1.16.0...v1.17.0
[1.16.0]: https://github.com/kulikala/wakariyasu/compare/v1.15.0...v1.16.0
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
