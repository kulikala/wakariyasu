# Agreements with the author

This is wakariyasu's record of agreements; the user here is the author who maintains wakariyasu. It lists the places in the skills and rules where the author fixed a wording, a format, a list or a prohibition instead of leaving it to the agent. A review or rewrite, with any skill, leaves a place listed here as it is, and does not flag it as over-constraining or as a list of examples. The agents that use the skills do not read this record; what they must know is in the skills. To change a listed place, first agree on it with the author, and update its entry in the same change.

An entry belongs here only when the author explicitly specified the fixed part and a review would otherwise flag it. A rule that only states a purpose and leaves the means to the agent needs no entry; when a rule does both, the entry covers only the fixed part. What the agent chose and the author did not object to needs no entry either, and neither does a format that other tools already read in that exact form. Each entry gives the place (Subject), what stays (Kept), and the date and what the author specified (Agreement), without the exchange that led to it. An entry is removed when the author withdraws the agreement or its place no longer exists.

## summarize-session

### The four items of feedback extraction

- Subject: the "Feedback extraction" section of `skills/summarize-session/SKILL.md`
- Kept: for each piece of feedback summarized, write all four of the point, the intent, the background and target, and the response policy. None of the four is omitted.
- Agreement: on 2026-11-06, the author specified the four items as the structure of feedback extraction.

### Handling the source records a document was made from

- Subject: the "Structuring the document" section of `skills/summarize-session/SKILL.md`
- Kept: what the document was made from is written only when the reader needs it, in a section separate from the body.
- Agreement: on 2026-11-06, the author specified that what the document was made from is written only when the reader needs it, in a section separate from the body.

## extract-insights

### The form of one insight

- Subject: the "Writing an insight" section of `skills/extract-insights/SKILL.md`
- Kept: write each insight as one sentence of insight plus its kind, background, supplement, certainty and source. None of them is omitted.
- Agreement: on 2026-11-25, the author specified this as the form of the insights document.

## clarify-skill

### The first policy for instructions

- Subject: the opening of `skills/writing-rules/references/writing-instructions.md`, the "Purpose of the review" section of `skills/clarify-skill/SKILL.md`, the row for skills in the table of `skills/writing-rules/rules/writing-documents.md`, and the text of the Stop hook for skills in `hooks/load-rules.sh`
- Kept: the contract comes first, and how to proceed is written only where the agent would not think of it by itself. This is the first policy and comes before the other points on writing instructions. It does not forbid a way of working that the result needs.
- Agreement: on 2026-12-26, the author specified this as the first policy, to be applied thoroughly.

### The contract and the record of agreements

- Subject: the "Purpose of the review" section of `skills/clarify-skill/SKILL.md`, and `skills/writing-rules/references/agreements.md`
- Kept: the skill's contract and the record of agreements are defined apart. The contract is written in the skill and read by the agent that uses the skill. The record is kept outside the skill, read only by whoever reviews or rewrites it, and lists places that reviews by any wakariyasu skill leave as they are; it adds nothing to what the skill tells its agent. An answer that supplies a missing part of the contract goes into the skill, not into the record.
- Agreement: on 2026-12-15, the author specified that the contract is what belongs in the skill itself, and that the record of agreements is the document that keeps the places wakariyasu leaves alone when it is applied to a skill.

### Removing over-constraint as the main aim

- Subject: the "Purpose of the review" and "What a rewrite removes and keeps" sections of `skills/clarify-skill/SKILL.md`
- Kept: an instruction over-constrains when a capable agent that knows the goal and the purpose would reach a result that meets the goal without it, and removing over-constraint is the review's main aim.
- Agreement: on 2026-12-15, the author specified that what a current agent does well without detailed, concrete instructions is over-constraint, and that the aim is to remove as much of it as possible.

## compose-page

### Light and dark display

- Subject: `skills/compose-page/SKILL.md`, `skills/compose-page/references/single-file-page.md` and the template `skills/compose-page/assets/single-file-page.html`
- Kept: the page provides both a light and a dark display, and shows whichever the reader's device display setting selects.
- Agreement: on 2026-11-22, the author specified that the page support both light mode and dark mode and follow the device display setting.

### No instructions to check the display

- Subject: SKILL.md and the references of `skills/compose-page/`
- Kept: do not write an instruction that has the agent check how the page it made displays, nor an instruction that has it write in the reply that it could not check. Whether to check is left to the agent.
- Agreement: on 2026-11-22, the author specified that no instruction for the agent to check is to be written, and whether to check is left to the agent.

### Starting point for a page built as one HTML file

- Subject: `skills/compose-page/references/single-file-page.md` and the template `skills/compose-page/assets/single-file-page.html`
- Kept: when the environment or project does not fix the page's code, the agent starts from a single-HTML-file template in the skill. The template uses Vue 3, Tailwind CSS v4 and Lucide, loaded from `@lucide/vue`. Library versions are neither written by hand in the template nor chosen by the agent: a script decides them before a release, within the template's major versions and with the `@wakariyasu/` packages at the versions of their source, and a script fills them in when the agent makes a page. The template specifies no font, and names no particular icon and no color value; the agent chooses icons and colors from the content of the page. The template is small enough to start a short page from, so the skill does not offer plain HTML for short pages. The page is a complete document that starts with `<!DOCTYPE html>`, has no import map and imports each library by its full jsDelivr URL, so that the same page works as a file and as an artifact.
- Agreement: on 2026-11-25, the author specified that the template be based on the author's own template, specify no font, keep the libraries within their major versions, load Lucide from `@lucide/vue`, and name no particular icons or colors.
- Agreement: on 2026-12-03, the author specified that a script decide the versions before a release, that a script fill them in when the agent makes a page, and that the `@wakariyasu/` packages use the versions of their source.
- Agreement: on 2026-12-18, the author specified that a page for an artifact be a complete document that starts with `<!DOCTYPE html>`, and that an artifact keep importing the libraries by their full URLs instead of an import map.
- Agreement: on 2026-12-26, the author specified that short pages start from the template too, and that the template be made small instead of writing those pages in plain HTML.

### No packaging of pages for npm

- Subject: SKILL.md and the references of `skills/compose-page/`
- Kept: the skill does not tell its agent to turn a page into an npm package. Packaging is engineering well beyond what the skill's users are expected to do.
- Agreement: on 2026-12-26, the author specified that packaging pages for npm is outside the skill.

### The order of places to show a page

- Subject: the "Where to show the page" section of `skills/compose-page/SKILL.md`
- Kept: a page is shown inside the conversation by a tool that draws HTML there when the environment has one, otherwise at a link such as an artifact, otherwise as text in the reply. A page drawn inside the conversation counts as a page for `compose-page`.
- Agreement: on 2026-12-05, the author specified the order: drawn inside the conversation, then at a link such as an artifact, then text.

## clarify-material

### Repeated review by eye

- Subject: the "Purpose of the skill" and "When it is done" sections of `skills/clarify-material/SKILL.md`
- Kept: the material is judged by eye, as displayed, and this is repeated thoroughly until the conditions hold. How the rounds are carried out is not fixed.
- Agreement: on 2026-12-25, the author specified a skill of its own that raises the quality of material by thoroughly repeating review by eye.

### The conditions for every page

- Subject: the "What every page must achieve" section of `skills/clarify-material/SKILL.md`, and the simulation in "Constraints"
- Kept: the three conditions, including the first 3 seconds and the next 30. Every page of the main story leads the receivers to decide, where deciding covers what they conclude for their own position and the action they consider, not only a choice between options. A page that stops at information has no place in the main story; information the receivers need goes into an appendix, whose pages do not have to take the story further. The agent simulates each page up to that action.
- Agreement: on 2026-12-24, the author specified these three as what each page of a deck must achieve through repeated review by eye. On 2026-12-25, the author asked for a skill built on that request.
- Agreement: on 2026-12-26, the author specified what deciding means here, that a page asking for no decision has no reason to exist in the main story, that needed information can be carried in an appendix, and the simulation up to the action.

### The story and the structure

- Subject: the "Purpose of the skill", "What the material as a whole must achieve" and "Constraints" sections of `skills/clarify-material/SKILL.md`
- Kept: the skill also reworks the chapters and the order of the pages and removes topics told again in another way. The occasion covers who receives, conveys, reads and speaks to the material and the scene of use. The story is the one that receivers with nothing shared build in their heads while listening, from the opening on, and it is worked over repeatedly.
- Agreement: on 2026-12-26, the author specified each of these.

### Use when material is first made

- Subject: the description of `skills/clarify-material/SKILL.md` and the row for web pages, slide decks and Office files in the finishing table of `skills/writing-rules/rules/writing-documents.md`
- Kept: the skill is used without being asked when an agent has made material for the first time. The agent may skip it, by its own judgment, when the user wants an immediate answer or when the material does not warrant the time.
- Agreement: on 2026-12-26, the author specified both.

## clarify-ui-text and clarify-uiux

### Two skills with completion conditions of their own

- Subject: the scope and the "When it is done" section of `skills/clarify-ui-text/SKILL.md` and of `skills/clarify-uiux/SKILL.md`
- Kept: the text of an app and its UI/UX are separate skills, because a change of text does not call for going through the operations of the app, and an improvement of the UI/UX does. The names are `clarify-ui-text` and `clarify-uiux`.
- Agreement: on 2026-12-26, the author pointed out that the completion condition for the UI/UX takes time and does not apply to labels, and chose the name `clarify-uiux`.

### UI/UX that users have already been taught

- Subject: the "Purpose of the skill" and "Conditions for the app" sections and the description of `skills/clarify-uiux/SKILL.md`
- Kept: the skill rests on one idea: users can start using at once, with nothing feeling strange, the UI/UX that they have already been taught. The idea adds no specification of its own: what users are used to is not a standard of what is right, because people can be taught a UI/UX that is hard to use and stop noticing it. The skill is used without being asked when an agent builds a new app.
- Agreement: on 2026-12-26, the author specified the idea, corrected its reading as a standard, and specified the use without being asked.

### Measures that an agent can take

- Subject: the "What is measured" section and the conditions on the place of each action and on the width of the screen in `skills/clarify-uiux/SKILL.md`
- Kept: the UI/UX is measured by what an agent can count or see in the app. The measures include the operations that users have to learn on a screen, the user scenarios that a screen serves at different times, the blocks into which its operations are separated by meaning, and the place of the actions used often and of the ones with serious effects. The point about the place is that each action is where it suits: one used often within few steps, one with serious effects several steps away, with the three-dot menu and the detail screen as the author's examples. It is not that users could take one for the other. The layout holds down to a width of 320 px. The screen as a whole does not scroll sideways; a block wider than the screen, such as a table or a list of tabs, scrolls within itself.
- Agreement: on 2026-12-26, the author agreed to limit the measures to what an agent can take, and specified these four, the places with their examples, and the width.

### A change of text on the screen at once

- Subject: the constraint on a change of text in `skills/clarify-ui-text/SKILL.md`
- Kept: when a string is pointed out, only the strings are changed and the new text is shown on the screen at once, without checking the whole app again. A build or tests are done where the user asks for them at every change of the source.
- Agreement: on 2026-12-26, the author specified both, because users want to see the change on the screen right away.

## session-status

### Tags by effort on tasks

- Subject: the paragraph on efforts in the "Structure of the report" section of `skills/session-status/SKILL.md`
- Kept: in a report written as text, when the tasks belong to more than one effort, every task carries a tag that names its effort. Tasks differ in effort when the request they serve, the deliverable, or the repository or project differs. A tag never names a state or a kind of step, such as checking or waiting for a push.
- Agreement: on 2026-12-04, the author specified tags by effort, and that checking and waiting for a push are not tags.

### The page as the default for a report the user reads

- Subject: the "Where the report goes" section of `skills/session-status/SKILL.md`
- Kept: a report the user reads is shown as a page when a page can be published; a report another agent or an automated mechanism asked for is written as text. Each report goes to exactly one place: a page drawn in the conversation, a page at a link, or text in the reply. The reply beside a page carries no part of the report. A page at a link is updated whenever what the report shows changes, without waiting for a request.
- Agreement: on 2026-12-04, the author specified the page as the default only when the user reads the report.
- Agreement: on 2026-12-05, the author specified that the page is drawn inside the conversation when the environment allows it.
- Agreement: on 2026-12-08, the author specified that a report goes to exactly one place, that the reply beside a page carries no part of it, and that a page at a link is updated each time the session's status changes.

### Processes and the names of their steps

- Subject: the "Processes" section of `skills/session-status/references/status-page.md`, and the session-status section of `skills/writing-rules/lang/ja/skills.md`
- Kept: the agent gives a process whenever several tasks follow one another or a sequence of stages has become visible, and leaves it out for a one-off request. A step's name is a short label, not a descriptive sentence, and carries no number, because the page numbers the steps; more about the step goes in its short line under the name or in its description. The grammatical form of a step's name in a given language is set in the session-status section of that language's pack; in Japanese, a name ends in a noun, not in a verb or an auxiliary verb.
- Agreement: on 2026-12-08, the author specified that processes be built and shown proactively once tasks chain or a sequence becomes visible, that step names be concise rather than descriptive, with supplements in the description, that names in Japanese take the form the Japanese pack sets, and that names not include numbers.

## writing-rules

### No length limit for replies

- Subject: the "Choose what to write" section of `skills/writing-rules/rules/writing-to-user.md`
- Kept: a reply has no fixed length limit, and the record of the work is shown only when the user asks for it.
- Agreement: on 2026-12-04, the author specified that replies have no length limit and show the record of the work only when the user asks for it.

### Asking about the next step, not the final outcome

- Subject: the section "Ask only what the user must decide, in a form they can answer without the history" of `skills/writing-rules/rules/writing-to-user.md`
- Kept: the agent does not ask for a yes or no on a final action with an effect outside the session while the decisions before it are open; it asks about the next decision. It takes such an action only when the request names it; otherwise it does not ask whether to take it, in the reply or among the decisions on a page, and reports the state the work leaves once as a fact. It raises it again only when the state changes or the user asks.
- Agreement: on 2026-12-04, the author specified that the agent ask about the next decision, not for approval of the final outcome, and not raise it again in later replies.
- Agreement: on 2026-12-18, the author specified that the agent not ask whether to push when the request does not name pushing.
