---
name: clarify-page
description: Make a page (an artifact, an HTML file, or HTML shown in the chat) clear at a glance, by its structure, by figures, and by the headings, frames, tags, colors and icons that mark things apart, without changing what it says. Use when asked to make an existing page clearer, easier to scan or easier to follow, and when told that readers get lost on a page, that it is hard to tell apart or that its parts look alike. Also use, together with compose-page, for the structure, the figures and the look of a page you are making. To change what a page says, use compose-page. For the diff of a change, use show-changes. To reword a document read as prose, use review-for-readers. To improve a page thoroughly, over many rounds, use clarify-material. For an app, use clarify-ui-text (its text) or clarify-uiux. Also applies when the user says the same thing in another language.
---

# Purpose of the skill

On many pages the content is right and readers still get lost: they do not find the conclusion, and cannot see what is selected, what is asked of them, or what is already answered or settled. Work on the structure of the page and on what it shows as a figure, a color or a mark, until readers find what they came for and see how items differ at a glance.

The order and the grouping of the content, the form it is shown in, headings, tags and labels may all change. The claims, facts, numbers and decisions stay as they are. Rules that the page's own tool or host sets for its code come first.

Judge the page from where its readers stand: who they are and what they come to find (the state, a decision to make, a thing to open). When neither the request nor the page identifies them, assume the readers that the request and the subject most plausibly imply, name them in the reply, and write nothing about them on the page, comments and data attributes included.

## Structure

- What readers need first, which is the conclusion, the overall situation and what is still undecided, can be read on the first screen, even on a page asked to cover every detail.
- Items are grouped the way readers group them in their own conversations, and readers can finish one item before the next. Items of the same kind show the same information in the same place and form; an item that has nothing for a piece of information keeps its slot and shows that it is empty.
- What is decided, what is assumed, what someone wishes and what is still open can be read apart. A difference made by wording alone is easily missed.
- Options are laid out so that readers can answer by naming one. The work that follows the choice stands apart from them. When readers are to answer on the page itself, use the parts of the `compose-page` skill, which bring the answer back.
- What readers treat as evidence, such as a source or how a number was obtained, is near the number or field that uses it.
- An element such as a summary, a legend or a control is on the page only when readers would lose information without it. A control that switches views says what operating it will show.

## Figures

Stages, progress, quantities, proportions, composition, relationships and routes are easier to see in a figure than to read in prose; a table suits comparing rows. Readers take in the form of a figure before its words, for example as an order in time, as items of equal rank, or as something to operate, so use a form only when what it says is true of the content. When several forms fit, choose the one that needs the fewest operations and eye movements. Show that a value or a date is missing rather than making one up. Give a figure a legend when it carries meaning only by color or line style, and give the states, people and items in it the colors and shapes they have in the rest of the page.

Before you use a timeline, a flow diagram, collapsible sections or badges, read in `references/page-techniques.md` how each tends to fail.

## Cues that mark things apart

Use a cue only when it answers a question the reader has, and use it the same way everywhere on the page. When two cues carry the same information on an item, keep the one nearest the start of the item in reading order. Prefer changing a cue the page has over adding one, and replace a cue of the wrong kind rather than put a second beside it.

- **Headings** tell the reader what a section is and where to find it. A heading names the section's subject or conclusion in words the reader uses, and headings at the same level name the same kind of thing. Information apart from the subject, such as a unit of time or a date, goes in a tag. Remove a heading that only restates the one above it.
- **Frames** (boxes, borders, background panels) tell the reader what belongs together and what stands apart. Frame one unit of content that the reader handles as a whole. Give a different frame to a different kind of content.
- **Tags** (badges and labels) carry a property of an item that readers use to sort, compare or decide: its kind, its owner, its state. People, categories and states are easier to pick out in tags than inside sentences. A tag that every item shares tells nothing, so drop it or move it to the heading. Use a tag for one property, and keep its words short and fixed.
- **Colors** tell the reader about a property that matters for a decision, such as whether attention is needed, how far along something is or whether it is settled. Assign colors by that property, not one per name. Keep one meaning for one color across the page, and do not let information of different kinds (people, states, items) share a color, because readers then take one kind for another. Never let color be the only carrier of a meaning (add a word or a shape). A colored state looks more definite than a sentence: show its basis, such as the planned date, where readers can check it, and do not show a concern whose basis is unchecked as a definite delay or problem.
- **Icons** help the reader recognize a kind of thing faster than reading the word. Use one icon for one meaning, and keep it next to the word that names it.

## When the page is done

- Readers find what they came for without reading every word, and each cue means one thing across the page.
- Text and cues can be read in the light and the dark appearance and in a black-and-white printout.

When the page is longer than one screen or you are unsure how it reads, have a separate agent read only the page, as it is drawn on the screen. Fix the places where what it concludes, or what it believes it is asked to do, differs from what the page means, and where it could not tell things apart.

Change a page that belongs to the user, or that you made, in place. Return anyone else's page as a copy, and leave the original as it is unless asked to replace it, because it belongs to its author. Show it in the place that "Where to show the page" of the `compose-page` skill gives. In the reply, say in a few lines what became easier to find or tell apart.
