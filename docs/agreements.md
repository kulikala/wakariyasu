# Agreements with the author

The author, who maintains wakariyasu, decided the following. Leave it as it is in every review, even where it looks too strict or too detailed. To change any of it, ask the author first, then change the text and this table together.

| What stays | Where | Decided on |
|---|---|---|
| Each piece of feedback is written as four items: the finding, the intent, the background and target, and the response policy. | `summarize-session`, "Feedback extraction" | 2026-11-06 |
| An insight is one sentence with its kind, background, notes, certainty and source. | `extract-insights`, "Writing an insight" | 2026-11-25 |
| Every new page starts from the template, whatever its length. The template uses Vue 3, Tailwind CSS v4 and Lucide. | `compose-page`, "What a page is built from" | 2026-11-25, 2026-12-26 |
| A page has a light and a dark display, and follows the reader's setting. | `compose-page`, "What a page is built from" and the template | 2026-11-22 |
| The places to show a page come in this order: inside the conversation, at a link, as text in the reply. | `compose-page`, "Where to show the page" | 2026-12-05 |
| Three seconds are enough to see what to take from a page, and the next 30 to see what to decide. | `clarify-material`, "What every page must achieve" | 2026-12-24 |
| For each page, the agent simulates what people think from it and what they consider doing. | `clarify-material`, "Constraints" | 2026-12-26 |
| When someone points out a string in an app, only the strings change, and the rest of the app is not checked. A build or tests follow only where the person or the project asks for them. | `clarify-ui-text`, "Constraints" | 2026-12-26 |
| What is measured in an app includes the operations users have to learn, the scenarios one screen serves, the blocks its operations form, and the steps to an action used often or one with serious effects. | `clarify-uiux`, "What is measured" | 2026-12-26 |
| A three-dot menu and a detail screen are the examples of a place for an action with serious effects. | `clarify-uiux`, "Conditions for the app" | 2026-12-26 |
| The layout holds down to a width of 320 px. A wide block scrolls sideways within itself; the whole screen does not. | `clarify-uiux`, "Conditions for the app" | 2026-12-26 |
| In a report written as text, tags group the tasks by the work they belong to. A state such as waiting is never a tag. | `session-status`, "Structure of the report" | 2026-12-04 |
| By default, a report for the user is a page, and a report for another agent is text. | `session-status`, "Where the report goes" | 2026-12-04 |
| A report is in one place: the reply beside a page repeats none of it. A page at a link is updated whenever the report changes. | `session-status`, "Where the report goes" | 2026-12-08 |
| The name of a step in a process is a short label without a number. In Japanese it ends in a noun. | `session-status`, "Processes" in `status-page.md`; `writing-rules`, `lang/ja/skills.md` | 2026-12-08 |
| The agent does not ask whether to do something that the request does not name, such as a push. It reports once that it is not done. | Rule `writing-to-user.md`, "Ask only what the user must decide" | 2026-12-04, 2026-12-18 |
| Whether a Japanese manual or article is written in the polite style (です・ます) or the plain style (だ・である) is left open. It depends on the document, and the user chooses each time. | `writing-rules`, `lang/ja/documents.md`, the table of defaults by kind of document | 2026-12-28 |
