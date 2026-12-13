# Constraints agreed with the author

This is wakariyasu's record of constraints agreed with the user; the user here is the author who maintains wakariyasu. It lists the places in the skills and rules where the author fixed a wording, a format, a list or a prohibition instead of leaving it to the agent. A review does not flag a constraint listed here as over-constraining or as a list of examples. To change one, first agree on it with the author, and update its entry in the same change.

An entry belongs here only when the author explicitly specified the constraint and a review would otherwise flag it. A rule that only states a purpose and leaves the means to the agent needs no entry; when a rule does both, the entry covers only the fixed part. What the agent chose and the author did not object to needs no entry either, and neither does a format that other tools already read in that exact form. Each entry gives the place of the constraint (Subject), the constraint in force (Constraint), and the date and what the author specified (Agreement), without the exchange that led to it. An entry is removed when the author withdraws its constraint or its place no longer exists.

## summarize-session

### The four items of feedback extraction

- Subject: the "Feedback extraction" section of `skills/summarize-session/SKILL.md`
- Constraint: for each piece of feedback summarized, write all four of the point, the intent, the background and target, and the response policy. None of the four is omitted.
- Agreement: on 2026-11-06, the author specified the four items as the structure of feedback extraction.

### Handling the source records a document was made from

- Subject: the "Structuring the document" section of `skills/summarize-session/SKILL.md`
- Constraint: what the document was made from is written only when the reader needs it, in a section separate from the body.
- Agreement: on 2026-11-06, the author specified that what a work record was extracted from is to be written in a separate section if necessary.

## extract-insights

### The form of one insight

- Subject: the "Writing an insight" section of `skills/extract-insights/SKILL.md`
- Constraint: write each insight as one sentence of insight plus its kind, background, supplement, certainty and source. None of them is omitted.
- Agreement: on 2026-11-25, the author specified this as the form of the insights document.

## compose-page

### Light and dark display

- Subject: the "Settled and unsettled, options, and controls" section of `skills/compose-page/SKILL.md`, and `skills/compose-page/references/single-file-page.md`
- Constraint: the page provides both a light and a dark display, and shows whichever the reader's device display setting selects.
- Agreement: on 2026-11-22, the author specified that the page support both light mode and dark mode and follow the device display setting.

### No instructions to check the display

- Subject: SKILL.md and the references of `skills/compose-page/`
- Constraint: do not write an instruction that has the agent check how the page it made displays, nor an instruction that has it write in the reply that it could not check. Whether to check is left to the agent.
- Agreement: on 2026-11-22, the author specified that no instruction for the agent to check is to be written, and whether to check is left to the agent.

### Starting point for a page built as one HTML file

- Subject: `skills/compose-page/references/single-file-page.md` and the template `skills/compose-page/assets/single-file-page.html`
- Constraint: as the starting point for when the environment or project does not fix the page's code, include a single-HTML-file template that uses Vue 3, Tailwind CSS v4 and Lucide. The URLs in the template carry the library versions as placeholders. The exact versions a release loads are recorded in `shared/package.json`, which `dev/build` copies into the skill as `package.json`, and are decided before the release by `dev/update-pins.py` (the latest within the template's major versions, and the `@wakariyasu/` packages at the versions in `packages/`). When the agent makes a page, `scripts/page-template` fills the placeholders from that copy in `compose-page`. For an artifact, the file leaves out the document skeleton that the publishing step adds. No font is specified; the browser's default font is used. Lucide is loaded from `@lucide/vue`. The template's code names no particular icon and no color values; they are placeholders, and the agent chooses the icons and colors from the content of the page.
- Agreement: on 2026-11-25, the author specified taking in the author's own template, supporting the light and dark displays, handling the document skeleton separately for artifacts, specifying no font, keeping the template's major versions, loading Lucide from `@lucide/vue`, and naming no particular icons or colors.
- Agreement: on 2026-12-03, the author specified that a script decide the versions before a release and record them, that a script fill the template from that record, and that the `@wakariyasu/` packages use the version numbers in the source.

### The order of places to show a page

- Subject: the "Where to show the page" section of `skills/compose-page/SKILL.md`, and the sections of `session-status`, `show-changes` and `explain-clearly` that point to it
- Constraint: a page is shown inside the conversation by a tool that draws HTML there when the environment has one, otherwise at a link such as an artifact, otherwise as text in the reply. A page drawn inside the conversation counts as a page for `compose-page`.
- Agreement: on 2026-12-05, the author specified the order: drawn inside the conversation, then at a link such as an artifact, then text.

## session-status

### Tags by effort on tasks

- Subject: the paragraph on efforts in the "Structure of the report" section of `skills/session-status/SKILL.md`
- Constraint: whenever the task section lists several tasks that fall into more than one group, every task carries a tag that names its effort. A tag never names a state or a kind of step, such as checking or waiting for a push.
- Agreement: on 2026-12-04, the author specified tags by effort, and that checking and waiting for a push are not tags.

### The page as the default for a report the user reads

- Subject: the "Where the report goes" section of `skills/session-status/SKILL.md`
- Constraint: a report the user reads is shown as a page when a page can be published; a report another agent or an automated mechanism asked for is written as text. Each report goes to exactly one place: a page drawn in the conversation, a page at a link, or text in the reply. The reply beside a page carries no part of the report. A page at a link is updated whenever what the report shows changes, without waiting for a request.
- Agreement: on 2026-12-04, the author specified the page as the default only when the user reads the report.
- Agreement: on 2026-12-05, the author specified that the page is drawn inside the conversation when the environment allows it.
- Agreement: on 2026-12-08, the author specified that a report goes to exactly one place, that the reply beside a page carries no part of it, and that a page at a link is updated each time the session's status changes.

### Processes and the names of their steps

- Subject: the "Processes" section of `skills/session-status/references/status-page.md`, and the session-status section of `skills/writing-rules/lang/ja/skills.md`
- Constraint: the agent gives a process whenever several tasks follow one another or a sequence of stages has become visible, and leaves it out for a one-off request. A step's name is a short label, not a descriptive sentence, and carries no number, because the page numbers the steps; more about the step goes in its short line under the name or in its description. The grammatical form of a step's name in a given language is set in the session-status section of that language's pack.
- Agreement: on 2026-12-08, the author specified that processes be built and shown proactively once tasks chain or a sequence becomes visible, that step names be concise rather than descriptive, with supplements in the description, that names in Japanese take the form the Japanese pack sets, and that names not include numbers.

## writing-rules

### Showing the effect on the user, not the record of the work

- Subject: the "Choose what to write" section of `skills/writing-rules/rules/writing-to-user.md`
- Constraint: a reply has no fixed length limit, and the record of the work is shown only when the user asks for it.
- Agreement: on 2026-12-04, the author specified this policy, with no length limit for replies.

### Asking about the next step, not the final outcome

- Subject: the section "Ask only what the user must decide, in a form they can answer without the history" of `skills/writing-rules/rules/writing-to-user.md`
- Constraint: the agent asks about the first step that needs the user, not for a yes or no on the final action with an effect outside the session. After a request to lay out, report or prepare, it reports the state once and does not raise it again.
- Agreement: on 2026-12-04, the author specified that the agent ask about the first step that needs the user, not for approval of the final outcome, and not raise it again in later replies.
