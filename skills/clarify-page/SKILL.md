---
name: clarify-page
description: Make an existing page (an artifact, an HTML file, or HTML shown in the chat) easier to tell apart, without changing what it says, by working on how it marks things apart (tags, frames, headings, icons and colors), and hold the policy for those cues. Use when asked to make an existing page clearer, easier to scan or easier to follow, when told that a page is hard to tell apart or that its parts look alike, and when another skill or you need the policy on tags, frames, headings, icons and colors before building a page. For a page that does not exist yet, or to change what an existing page says or how its content is ordered, use compose-page, which follows this policy. For the diff of a change, use show-changes. To reword a document read as prose, use review-for-readers. To improve a page thoroughly, over many rounds, use clarify-material. For an app, use clarify-ui-text (its text) or clarify-uiux. Also applies when the user says the same thing in another language.
---

# Purpose of the skill

A reader opens a page to find what is settled, what waits for them and how items differ. On many pages the content is right and the reading is hard because the cues that mark things apart are missing, repeated on everything, or used for different things in different places. This skill reviews an existing page for those cues and fixes them. It also holds the policy for the cues, which `compose-page` uses when it builds a page.

The cues are tags, frames, headings, icons and colors. Content is changed only when a cue cannot work without it, for example a heading that says nothing about its section, and only in ways that keep its meaning (rewording a heading, removing a redundant one). To change the cues, change the styles, classes and attributes of the existing elements and the words of headings, tags and labels. Changing a claim or the order in which the content is presented, and rebuilding a section from other elements, belong to `compose-page`. Facts, numbers and decisions on the page stay as they are. Where the page's own tool or host sets rules for its code, follow them for the code and this skill for the cues.

## Policy for the cues

Use a cue only when it answers a question the reader has, and use it the same way everywhere on the page.

- **Headings** tell the reader what a section is and where to find it. A heading names the section's subject or conclusion in words the reader uses; headings at the same level are the same kind of thing, and the order of headings shows the order in which the reader needs the sections (when that order is wrong, reordering the sections is a change for `compose-page`). Remove a heading that only restates the one above it.
- **Frames** (boxes, borders, background panels) tell the reader what belongs together and what stands apart. Frame one unit of content that the reader handles as a whole. Give a different frame to a different kind of content, and the same frame to the same kind.
- **Tags** (badges and labels) carry a property of an item that readers use to sort, compare or decide: its kind, its owner, its state. A tag that every item shares tells nothing, so drop it or move it to the heading. Use a tag for one property per kind of information, and keep the words of a tag short and fixed. Show the same person, state or item in the same color and shape everywhere on the page, so that readers can connect them across places.
- **Colors** tell the reader about a property that matters for a decision, such as whether attention is needed, how far along something is or whether it is settled. Assign colors by that property, not one per name. Keep one meaning for one color across the page, and do not let information of different kinds (people, states, items) share a color, because readers then take one kind for another. Never let color be the only carrier of a meaning (add a word or a shape), and keep text readable in both the light and the dark appearance and in a black-and-white printout.
- **Icons** help the reader recognize a kind of thing faster than reading the word. Use an icon only where it adds recognition, use one icon for one meaning, and keep it next to the word that names it.

When two cues carry the same information on an item, keep the one nearest the start of the item in reading order.

## Reviewing and fixing a page

1. Read the page as its reader would. Settle who the readers are and what they come to find (the state, a decision to make, a thing to open). When neither the request nor the page identifies the readers, assume those that the request and the page's subject most plausibly imply, name them in the reply that hands the page back, and write nothing about them in the page (nor in comments or data attributes).
2. Find the places where a reader cannot tell things apart or cannot find what they need: items that look alike but differ, items that look different but are the same kind, a cue that means different things in different places, a cue on every item, a section whose heading does not say what it holds, and a meaning carried by color alone.
3. For each place, apply the policy above. Prefer changing an existing cue over adding a new one; when the existing cue is of the wrong kind for the question (a color where a word is needed), replace it rather than add a second beside it.
4. Where the page has a figure or a block drawn by hand next to other content that shows the same things (states, people, items), give it the same colors and shapes.
5. The page is done when what the readers from step 1 come to find is visible without reading every word, each cue means one thing across the page, no cue is left that tells the reader nothing, the page holds up in the light and the dark appearance and in a black-and-white printout, and no trace of the review is left in the page.
6. Return the clarified page as a new version or a copy, not over the original, unless asked to replace it or you made the page in this session, because the original belongs to its author. Hand the page back in the place chosen by the section "Where to show the page" in the `compose-page` skill's `SKILL.md`. In the reply, say in a few lines what became easier to tell apart, and name any content you changed.

When the page is large (more than one screen of items, or several sections) or you are unsure how it reads, have a separate agent read the page alone, given nothing of its history, and list where it cannot tell things apart; then fix those places.
