---
name: compose-page
description: Use when creating or revising content shown to people as a page, (an HTML file, an artifact, or HTML or a figure in the chat), including one where readers choose or answer. Decide its content, structure, wording, visuals and figures so that readers who do not know its history can read the conclusion, the state of things and the differences between items from the screen, and decide where to show it. Use when asked to make something into a page, an artifact or a visual, to show something visually or plainly, or to change what a page says or its order. For the agent's own status report, use session-status. To make an existing page easier to tell apart without changing what it says, use clarify-page. Also use, unasked, before you present a page you made for people. For the diff of a change, use show-changes. For a page another skill builds from its own template, that skill sets the content and this one where to show it. Not for a page only its author views. Also applies in another language.
---

# Purpose of the skill

Make a single HTML page that people look at into one where readers can read the conclusion, the state of things, and the differences between items from the screen. An item is each thing the page lays out side by side: something the reader handles as distinct, such as a case, a work stage, a person or an option. Readers know neither the exchanges in which the page was made nor the numbers and nicknames that the authors (the agent making the page and the person who asked for it) used during the work. On a page that only moves prose onto the screen, readers cannot tell what was decided, what the problem is, or where things differ until they have read all of it. Decide what the page shows, in what order and in what form, by what the reader should take from the screen.

A page here is any HTML that readers look at: a file, a page published at a link such as an artifact, or HTML drawn inside the conversation. A figure or table drawn inside the conversation is a page too, because its readers also read it without the exchanges in which it was made. Where the tool that draws or publishes the page has its own rules for the code, follow them for the code, and this skill for the content.

This skill does not cover the following.

- The agent's report on its own work to the user who directs it: the goal, the tasks and their states, and the decisions the agent waits on. `session-status` draws that report in a fixed form that the user learns once and reads on every update. A page this skill makes is about its subject, for whoever the page is for, and takes its structure and look from that subject; a page on the state of a project for a team, for example, belongs to this skill.
- The look itself, such as an attractive palette or typeface. The skill uses color, placement and layering only as far as they help readers tell things apart and read the page.

If the environment, the user, the team or the project has rules for building pages, those rules come first, and this skill fills the places they leave open. When nothing sets the page's code, start from the single HTML file that `references/single-file-page.md` describes, which runs without a build step.

When a section of the page asks readers to choose or answer and send the answer back, or shows a status, open decisions, deadlines, deliverables or tasks, use the `wk-` part that `references/page-parts.md` gives for that kind of section. The page template in `references/single-file-page.md` loads the parts. On an existing page, replacing a hand-written block with a part changes how the section is built, so it belongs to this skill and not to `clarify-page`; when a request to make a page clearer also needs such a change, this skill does the whole revision and follows the `clarify-page` policy for the cues. The parts are pieces of the page, not its design: the title area, the section headings, the palette and the order of the sections still come from the subject and the readers, and the parts take the page's colors, headings and layout through their options. Where no part fits the section, write it by hand.

When you use a timeline, a flow diagram, collapsible sections, badges (short words or phrases shown apart from headings and body text) or view switches, read in `references/page-techniques.md` the failures each technique tends to produce.

Put an element on the page (a summary, a description of the page, badges, a legend, controls) when readers would lose information without it. An element that carries no information buries the content readers use to decide.

## Where to show the page

When the user asked for a particular place, such as an artifact, a file or the chat, use that place. Otherwise show the page where the reader sees it with the least effort, so that the reader reads it while still in the conversation: take the first of these places that the tools available to you offer.

1. A tool that draws HTML inside the conversation itself, not at a link. The reader sees the page in the flow of the conversation without opening anything.
2. A page published at a link, such as an artifact.
3. Text in the reply. When the reader would lose what the page shows if it were text, such as the colored lines of a diff, save the HTML file instead and say where it is.

Move down the list when the page cannot work in a place. A drawing tool takes the page as input that the agent writes out in full, so a page that is mostly data copied in, such as a large diff, belongs at a link. A page the reader needs to come back to or pass on, such as one the user said they will share, also belongs at a link. A page drawn in the conversation is already in front of the reader, so the reply gives no link and does not repeat the page.

## Finishing the text before you present the page

Text on a page is a document, because readers read it without the exchanges in which the page was made. Write it by rules `writing-documents.md` and `polishing.md` of the `writing-rules` skill, and before you present a page you made or revised, finish the text the reader sees as `writing-documents.md` says for a web page or artifact under "When you finish writing". The finishing includes the checks that `documents.md` of the language pack for the page's language gives, such as the phrase-list check of the `check-terms` skill. Finish the text even when the request names only `compose-page`, because the request asks for a page that readers can read.

## Readers and what the page carries

Before making the page, settle who the readers are, what they do not know, and what they will decide from the page. If the request and the materials do not identify the readers, add the readers you assumed to the reply in which you present the page.

- Group items the way readers group them in meetings and conversation, and call them by the readers' names. Take readers' names for things from the wording of the request and from materials the readers wrote or use.
- Show what readers can now do, what was decided, and what remains, rather than what the authors did. Include the work process when readers ask for it.
- On a page that sorts out open issues, let readers read separately what was decided, the premises, the wishes of the people involved, and what is still undecided. When these are mixed, readers cannot pick out what to discuss.
- An assessment such as whether something is late or has a problem looks more definite as a colored status than as a sentence, and moves readers' decisions directly. Show the basis (the planned date or the standard it was compared against) where readers can check it, and do not show a concern whose basis you have not checked as a definite delay or problem.

## Structure

- Make what readers need first, such as the conclusion, the overall situation and what is still undecided, readable on the first screen. Even on a page asked to cover every detail, a page of details alone does not let readers grasp the content.
- Let readers check what they treat as evidence, such as sources and how numbers were obtained, near the figure or field that uses it.
- Let readers copy the text they select, because readers carry parts of a page into their own notes and messages. The template that `references/single-file-page.md` describes has a copy button for this. When you build a page that does not start from the template, add a button that behaves the same way.
- Help readers keep their place while they read, not only when the content is laid out. When the pointer rests on a unit that readers read as one (a paragraph, a list item, a table row, a card), give the unit a soft tint, so the eye does not lose its line in long text or wide rows. Keep the tint fainter than the cues for telling things apart, so that it does not read as a difference, and show it only on devices whose pointer can hover, so that it does not stay on after a tap. The template that `references/single-file-page.md` describes has a class for this.
- Group information that differs by item so that readers can finish reading one item at a time. When you lay out items of the same kind, show the same information in the same place and form, so that readers can compare items. When an item has no content for some information, keep its slot and show that it is empty; dropping the slot shifts the places readers compare.

## Headings and words

- Keep information that is separate from what a heading names, such as the time unit, the role of a section or a date, out of the heading's wording and show it as a badge. In the title too, keep the subject's name and the point in time the content describes apart, so that readers can read each on its own.
- Use names that appear in source materials as the sources spell them, so that readers can match them against the sources. When sources spell a name differently, use the spelling in the source the readers use.
- Name what the page newly names (fields, controls, states) with words readers already use.

## Cues for telling things apart

Follow the policy of the `clarify-page` skill for the cues that let readers tell things apart (headings, frames, tags, colors and icons), so that a page made new and a page made clearer later use the same cues. In addition:

- People, categories and states are easier for readers to pick out and compare as badges than embedded in sentences.
- Give a figure that conveys meaning only through color or line style a legend that explains the meaning.

## Settled and unsettled, options, and controls

- Show settled and unsettled information so that readers do not confuse them. In a list, a distinction made by wording alone is easily missed.
- On a page that asks readers to choose, lay out the options so that readers can answer by naming an option briefly. Show the work that comes after the choice apart from the options.
- Add a control that switches views when readers have a use for it, and name it so that the name says what operating it will show.
- Provide both a light and a dark appearance, and show the one that matches the display setting of the reader's device (the OS or browser setting).

## Figures and quantities

Stages, progress, quantities, proportions, composition, relationships and routes are easier to read as a figure than as prose. A table suits comparing rows. When the same content can take several forms, choose the one that needs the fewest operations and eye movements from readers. Do not make up values or dates that are not in the materials to fill a figure or a field. Where a value is missing, show that it is missing.
