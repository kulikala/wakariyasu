---
name: compose-page
description: Build a page for people (an HTML file, an artifact, or HTML, a figure or a table in the chat), including one where readers choose or answer, on a small template with libraries and parts that work wherever the page is shown, and decide where to show it. Use when asked to make something into a page, an artifact or a visual, to show something visually, or to change what a page says. Also use, unasked, before you write a page for people. Together with it, use clarify-page for the structure, the figures and the look. For the agent's own status report, use session-status. To improve a page over many rounds, use clarify-material. For the diff of a change, use show-changes. For a page another skill builds from its own template, that skill sets the content and this one where to show it. Not for a page only its author views. Also applies when the user says the same thing in another language.
---

# Purpose of the skill

A page written from nothing fails to open in some of the places it is shown, grows large, and has to solve again the problems that all such pages share. Build every page on one architecture instead: a small HTML file that opens by itself, in the conversation and as an artifact, that can be handed over as it is, and that brings what its readers choose or write back to the agent's session.

A page here is any HTML made for people to look at, including a figure or a table drawn inside the conversation. What the page says, and to whom, follows `writing-documents.md` of the `writing-rules` skill; how the content is ordered, shown and marked apart follows the `clarify-page` skill. The agent's report on its own work, to the user who directs it, belongs to `session-status`.

Rules that the environment, the user, the team or the project has for building pages come first, and so do those of the tool that draws or publishes the page. This skill fills what they leave open.

## What a page is built from

Start every page you make, whatever its length, from the template that `scripts/page-template` prints, and add only what the page needs. A page that exists keeps its code and its place, unless its readers are now to answer on it and it cannot return what they enter; `clarify-page` says how to return a page that is not the user's.

| What the page does | What it is built from | Read |
|---|---|---|
| Shows something | The template: Vue 3 for views that switch, filter or open, Tailwind CSS v4, Lucide icons, a light and a dark appearance, a button that copies selected text, and a card that says what a link opens | `references/single-file-page.md` |
| Carries more than a few KB of data | `page-template --data`: the data packed into one string with [utfpack](https://github.com/kulikala/utfpack), at about half the size or less | `references/single-file-page.md` |
| Asks readers to choose or answer, or tracks tasks, deadlines or deliverables | `page-template --parts`: the `wk-` parts, which keep what readers enter and copy it as one text | `references/page-parts.md` |
| Sends what readers enter to the session without copying, or shows the session's response on the open page | On a Claude artifact, the separate skill [`building-reactive-artifacts`](https://github.com/kulikala/building-reactive-artifacts) | That skill |

When the user wants the page to send answers or show responses and `building-reactive-artifacts` is not available, use the `wk-` parts, and tell the user that readers copy and paste their answers and that the skill at the link lets the page send them.

## Constraints

- **The page is one HTML file with no build step**, so that whoever receives it needs only a browser and a network connection.
- **Libraries load from jsDelivr, each by the full URL of an exact version.** Artifacts accept scripts only from certain hosts, and jsDelivr is one of them. A library copied into the page makes it large and never gets the library's fixes, and a URL without an exact version changes the page after it was made. Some of the places a page is shown refuse an import map, so each import names its URL.
- **What readers enter is only in their own browser until it is copied from the page or sent by it.** When others than the user answer, the page or the message that hands it over says whom each of them returns the copied text to.
- **What readers are typing survives an update.** Publishing an artifact again reloads it for everyone who has it open. The `wk-` parts save what readers enter in the browser; a field you write yourself has to do the same.

## Where to show the page

When the user asked for a particular place, such as an artifact, a file or the chat, use that place. Otherwise show the page where the reader sees it with the least effort: take the first of these places that the tools available to you offer.

1. A tool that draws HTML inside the conversation itself, not at a link.
2. A page published at a link, such as an artifact.
3. Text in the reply. When the reader would lose what the page shows if it were text, save the HTML file instead and say where it is.

Move down the list when the page cannot work in a place. Two kinds of page belong at a link: one that is mostly data copied in, because the agent writes out in full what it gives a drawing tool, and one that is for others than the user or that someone needs to come back to.

A page drawn in the conversation is already in front of the reader, so the reply gives no link and does not repeat the page.

## When the page is done

- A page you made is built on the template, with none of its placeholders left.
- On a page that asks for an answer, readers can copy or send what they entered without writing it again.
- The text the reader sees is finished as `writing-documents.md` of the `writing-rules` skill says for a web page or artifact under "When you finish writing", with the checks that `documents.md` of the language pack for the page's language gives. This holds even when the request names only `compose-page`.
