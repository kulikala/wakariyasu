---
name: compose-page
description: Use when creating or revising content shown to people as a page (an HTML file, an artifact, or HTML or a figure in the chat), including one where readers choose or answer. Decide its content, structure, wording, visuals and figures so that readers can read the conclusion, the state of things and the differences between items from the screen, and decide where to show it. Use when asked to make something into a page, an artifact or a visual, to show something visually, or to change what a page says or its order. For the agent's own status report, use session-status. To make an existing page easier to tell apart without changing what it says, use clarify-page. To improve one over many rounds, use clarify-material. Also use, unasked, before you present a page you made for people. For the diff of a change, use show-changes. For a page another skill builds from its own template, that skill sets the content and this one where to show it. Not for a page only its author views. Also applies in another language.
---

# Purpose of the skill

Make a single HTML page that people look at into one where readers can read the conclusion, the state of things, and the differences between items from the screen. An item is each thing the page lays out side by side: something the reader handles as distinct, such as a case, a work stage, a person or an option. Readers know neither the exchanges in which the page was made nor the numbers and nicknames that the authors (the agent making the page and the person who asked for it) used during the work. Decide what the page shows, in what order and in what form, by what the reader should take from it, not by moving prose onto the screen.

A page here is any HTML that readers look at: a file, a page published at a link such as an artifact, or HTML drawn inside the conversation. A figure or table drawn inside the conversation is a page too. Where the tool that draws or publishes the page has its own rules for the code, follow them for the code, and this skill for the content.

This skill does not cover the following.

- The agent's report on its own work to the user who directs it: the goal, the tasks and their states, and the decisions the agent waits on. `session-status` draws that report in a fixed form. A page this skill makes is about its subject, for whoever the page is for, and takes its structure and look from that subject; a page on the state of a project for a team, for example, belongs to this skill.
- The look for its own sake. Color, placement and layering are used only as far as they help readers tell things apart and read the page.

If the environment, the user, the team or the project has rules for building pages, those come first, and this skill fills the places they leave open. When nothing sets the page's code, start from the single HTML file that `references/single-file-page.md` describes, which runs without a build step.

When a section asks readers to choose or answer and send the answer back, or shows a status, open decisions, deadlines, deliverables or tasks, use the `wk-` part that `references/page-parts.md` gives for that kind of section. The template in `references/single-file-page.md` loads the parts. On an existing page, replacing a hand-written block with a part changes how the section is built, so it belongs to this skill and not to `clarify-page`; when a request to make a page clearer also needs such a change, this skill does the whole revision and follows the `clarify-page` policy for the cues. The parts are pieces of the page, not its design: the title area, the section headings, the palette and the order of the sections still come from the subject and the readers. Where no part fits the section, write it by hand.

When you use a timeline, a flow diagram, collapsible sections, badges (short words or phrases shown apart from headings and body text) or view switches, read in `references/page-techniques.md` the failures each technique tends to produce.

Some pages must send what readers enter to the agent's session without copying, show the session's response on the open page, or update while readers have them open. For a Claude artifact, the separate skill [`building-reactive-artifacts`](https://github.com/kulikala/building-reactive-artifacts) builds those parts of the page; when it is among the skills available to you, use it for them and this skill for the rest. Otherwise build the page so that readers copy what they entered and paste it into the session (the `wk-` parts that take answers have a copy button), and update it by publishing it again. When the user asked for a page that sends or updates on its own and the skill is not available, tell the user that the page works by copying and pasting, and that the skill, at the link above, adds sending and updating on Claude artifacts.

Put an element on the page (a summary, a description of the page, badges, a legend, controls) only when readers would lose information without it.

## Where to show the page

When the user asked for a particular place, such as an artifact, a file or the chat, use that place. Otherwise show the page where the reader sees it with the least effort: take the first of these places that the tools available to you offer.

1. A tool that draws HTML inside the conversation itself, not at a link.
2. A page published at a link, such as an artifact.
3. Text in the reply. When the reader would lose what the page shows if it were text, save the HTML file instead and say where it is.

Move down the list when the page cannot work in a place. A drawing tool takes the page as input that the agent writes out in full, so a page that is mostly data copied in belongs at a link. A page the reader needs to come back to or pass on also belongs at a link. A page drawn in the conversation is already in front of the reader, so the reply gives no link and does not repeat the page.

## Finishing the text before you present the page

Text on a page is a document. Write it by the rules in `writing-documents.md` and `polishing.md` of the `writing-rules` skill, and before you present a page you made or revised, finish the text the reader sees as `writing-documents.md` says for a web page or artifact under "When you finish writing", including the checks that `documents.md` of the language pack for the page's language gives, such as the phrase-list check of the `check-terms` skill. Finish the text even when the request names only `compose-page`.

## Readers and what the page carries

Before making the page, settle the readers and what they will think and do from the page, as rule `writing-documents.md` says under "Writing the body of a document".

- Group items the way readers group them in meetings and conversation, and call them by the readers' names, taken from the request and from materials the readers wrote or use.
- Show what readers can now do, what was decided, and what remains, rather than what the authors did. Include the work process when readers ask for it.
- On a page that sorts out open issues, let readers read separately what was decided, the premises, the wishes of the people involved, and what is still undecided.
- How much text a page can hold depends on how it is read. For a page read at a glance, such as one shown while someone speaks, set beforehand a measurable limit on its text that suits the setting, and move what does not fit out of the main part or leave it to the speaker.
- An assessment such as whether something is late or has a problem looks more definite as a colored status than as a sentence. Show the basis (the planned date or the standard it was compared against) where readers can check it, and do not show a concern whose basis you have not checked as a definite delay or problem.

## Structure

- Make what readers need first, such as the conclusion, the overall situation and what is still undecided, readable on the first screen, even on a page asked to cover every detail.
- Put what readers treat as evidence, such as sources and how numbers were obtained, near the figure or field that uses it.
- Let readers copy the text they select. The template that `references/single-file-page.md` describes has a copy button for this; when you build a page that does not start from the template, add one that behaves the same way.
- When the pointer rests on a unit that readers read as one (a paragraph, a list item, a table row, a card), give the unit a soft tint, so the eye keeps its line. Keep the tint fainter than the cues for telling things apart, and show it only on devices whose pointer can hover. The template has a class for this.
- Group information that differs by item so that readers can finish reading one item at a time. When you lay out items of the same kind, show the same information in the same place and form. When an item has no content for some information, keep its slot and show that it is empty.

## Headings and words

- Keep information that is separate from what a heading names, such as the time unit, the role of a section or a date, out of the heading's wording and show it as a badge. In the title too, keep the subject's name and the point in time the content describes apart.
- Use names that appear in source materials as the sources spell them. When sources spell a name differently, use the spelling in the source the readers use.
- Name what the page newly names (fields, controls, states) with words readers already use.

## Cues for telling things apart

Follow the policy of the `clarify-page` skill for the cues that let readers tell things apart (headings, frames, tags, colors and icons). In addition:

- People, categories and states are easier to pick out and compare as badges than embedded in sentences.
- Give a figure that conveys meaning only through color or line style a legend that explains the meaning.

## Settled and unsettled, options, and controls

- Show settled and unsettled information so that readers do not confuse them; a distinction made by wording alone is easily missed.
- On a page that asks readers to choose, lay out the options so that readers can answer by naming an option briefly. Show the work that comes after the choice apart from the options.
- Add a control that switches views when readers have a use for it, and name it so that the name says what operating it will show.
- Provide both a light and a dark appearance, and show the one that matches the display setting of the reader's device (the OS or browser setting).

## Figures and quantities

Stages, progress, quantities, proportions, composition, relationships and routes are easier to read as a figure than as prose. A reader takes in the form of a figure before its words, for example as an order in time, as items of equal rank, or as something to operate, so use a form only when what it says is true of the content. A table suits comparing rows. When the same content can take several forms, choose the one that needs the fewest operations and eye movements from readers. Where a value or date is not in the materials, show that it is missing rather than making one up.
