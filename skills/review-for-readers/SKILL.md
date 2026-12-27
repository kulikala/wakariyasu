---
name: review-for-readers
description: Reread a document that will be handed over, sent or published (README, specification, procedure, proposal, rule, SKILL.md and so on) from the viewpoint of a reader who does not know the history of how it was written, and fix the places where that reader gets stuck or that could be said in fewer words. Use when the user says things like "Review it with a reader's eyes", "Look at it before we publish" or "Check whether someone reading it for the first time can follow it", when the user asks in any words to make a document clearer or easier to understand, and when the user says the same thing in another language. Also use without being asked after finishing a document that will be handed over, before handing it over. A separate agent without the history reads it, you fix what it raises, and another reads it again. For a page that is hard to tell apart, use clarify-page. For a deck or other material to be made thoroughly clear, its structure included, use clarify-material. For an app's text, use clarify-ui-text.
---

# Purpose

The writer remembers the exchanges during the writing and can fill in what the document does not state, and cannot see which sentences the target reader does not need. Have a reviewer who does not know the history read only the document, and fix the places where the reviewer gets stuck or that are extra.

## 1. Prepare the reviewer

Start a separate agent (a subagent), the reviewer, that has no history, and give it only the document (a file path or the full text) and the target reader as you settled them by rule `writing-documents.md` ("Writing the body of a document"): who they are, in what setting they read, what they know and do not know about the subject, and what they do after reading. For a document whose layout carries part of its content, you may give the form the reader receives instead of the text; extracted text does not show how much there is to read or what the layout says.

Do not give it the history of the work, the intent of the writing, or the places you fixed; it would fill in what the document leaves unsaid, as the writer does. Ask it not to open any other file.

If you cannot start a separate agent, reread the document yourself once from the start, using the points in "2. What to ask the reviewer". Reread only once, because the writer remembers the earlier version, and state in your report that the writer reread the document instead of a separate reviewer.

## 2. What to ask the reviewer

Give the reviewer every point below, or the narrower set that rule `writing-documents.md` gives for the kind of document. A point left out of the prompt goes unchecked. Ask the reviewer to read the document in order, without going back, then to answer the first point below and list the places that match the others, each with its location and the reason, without suggested fixes.

- In the reviewer's own words, as the target reader: what the document concludes, and what they would do next, including what they are asked to do.
- Words whose meaning is not settled: coined names, abbreviations without an explanation, abstract words with no definite content.
- Words whose referent is unclear: pronouns and demonstratives, and general words with no "of what" or "of whom".
- Sentences that need a premise the document does not state: matters decided in a conversation, the content of another document, an objection or an alternative that the wording answers.
- Places where the reviewer went back to reread, with the reason.
- What the reviewer still needs, after reading to the end, for the use the document serves and cannot infer.
- Sentences, entries and sections the reviewer could do without for that use.
- Sentences and paragraphs that could say the same in fewer words, including repetitions.

When the user or a reader has commented on this document, or on an earlier one for the same reader, add the standards those comments state to the points, without saying where you applied them.

Ask the reviewer to leave out questions that the target reader can answer from their own knowledge or from the documentation they have where they use the document. The reviewer judges this by what such documentation usually covers, without opening it. This exclusion does not cover gaps in the document's own wording: ask the reviewer to raise unsettled words, unclear referents and unstated premises even when the reviewer can guess what they mean, because the target reader's guess may be wrong there.

Also apply the section for review-for-readers in the `skills.md` of the language pack for the document's language, if any, to what you ask the reviewer. Language packs are in `skills/writing-rules/lang/<code>/`.

## 3. Fix and reread

When you asked for the first point, compare the reviewer's answer with what you settled. A difference is a place to fix, even when the reviewer raised nothing there.

Fix the places the reviewer raised, except those that ask for what the document's kind leaves out. Before adding what a reviewer asked for, check it against the reference for the document's kind, which rule `writing-documents.md` names; the reviewer does not know what that kind leaves to other documents. When a later reviewer raises a place you left alone because the document's kind leaves it out, leave it alone again. Fix each place by rewriting the passage in plain words for the reader, in as few words as possible; qualifiers added comment by comment leave sentences that only explain one another. Remove what the reviewer could do without and report what you removed; in instructions for agents, judge a removal by the over-constraint test of the `clarify-skill` skill, because a reviewer without the history cannot see which sentence prevents a failure. In instructions for agents, when a reviewer still asks for a detail the agent can find for itself, add the goal or constraint the agent lacks, not steps. Where you shorten wording, keep every claim, condition and number. Follow rule `writing-documents.md` ("Write documents that make sense on their own") in the `writing-rules` skill.
Fix meta-narrative with the `remove-meta-narrative` skill, unless rule `writing-documents.md` leaves it out for the kind of document (a changelog states the difference from the previous version on purpose). Finally, polish the document following rule `polishing.md` ("Polish what you wrote before handing it over") in the `writing-rules` skill.

After fixing, have a different reviewer who does not know the history read the document again; the same reviewer remembers the earlier version.
Repeat until a reviewer raises nothing you fix. Stop also when a round raises only problems that your earlier fixes introduced, or when the effort the document warrants is spent, and report what remains.

When a reviewer raises nothing you fix, apply the language pack's section for review-for-readers to the finished document.

## 4. What to report

- How many times you had the document read, and from which points the reviewer read it.
- The places the reviewer raised and how you fixed each. For a place you did not fix, the reason.
- What you have not verified.
