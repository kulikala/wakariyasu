---
name: review-for-readers
description: Reread a document that will be handed over, sent or published (README, specification, procedure, proposal, rule, SKILL.md and so on) from the viewpoint of a reader who does not know the history of how it was written, and fix the places where that reader gets stuck or that could be said in fewer words. Use when the user says things like "Review it with a reader's eyes", "Look at it before we publish" or "Check whether someone reading it for the first time can follow it", when the user asks in any words to make a document or page clearer or easier to understand, and when the user says the same thing in another language. Also use without being asked after finishing a document that will be handed over, before handing it over. Have a separate agent, given only the document and not the history, read it, fix the places it raises, and have it read the document again.
---

# Purpose

The writer remembers the exchanges during the writing and can fill in what the document does not state, and cannot see which sentences the reader does not need. Have a reader who does not know the history read only the document, and fix the places where that reader gets stuck or that are extra.

## 1. Prepare the reader

Start a separate agent (a subagent) that has no history, and give it only the document (a file path or the full text) and the assumed reader in one line: what that reader knows and does not know about the subject.

Do not give it the history of the work, the intent of the writing, or the places you fixed; it would fill in what the document leaves unsaid, as the writer does. Ask it not to open any other file, such as instruction files in the same repository.

If you cannot start a separate agent, reread the document yourself once from the start, using the points in "2. What to ask the reader". Reread only once, because the writer remembers the earlier version, and state in your report that the writer reread the document instead of a separate reader.

## 2. What to ask the reader

Ask the reader to read the document in order, without going back, then to list the places that match the following, each with its location and the reason, without suggested fixes.

- Words whose meaning is not settled: coined names, abbreviations without an explanation, abstract words with no definite content.
- Words whose referent is unclear: pronouns and demonstratives, and general words with no "of what" or "of whom".
- Sentences that need a premise the document does not state: matters decided in a conversation, the content of another document.
- Places the reader went back to reread, with the reason they went back.
- Questions the reader is left with after finishing and cannot answer: what the subject of the document can do, what the reader should do, and so on.
- Sentences and paragraphs that could say the same in fewer words, including repetitions.

Also apply the section for review-for-readers in the `skills.md` of the language pack for the document's language, if any, to what you ask the reader. Language packs are in `skills/writing-rules/lang/<code>/`.

## 3. Fix and reread

Fix the places the reader raised, except those that ask for what the document's kind leaves out. The reader does not know what the reference for that kind leaves to another document (rule `writing-documents.md` names a reference for changelogs, READMEs and instructions for agents), so check each place against that reference before adding. Where you shorten, keep every claim, condition and number. Follow rule `writing-documents.md` ("Write documents that make sense on their own") in the `writing-rules` skill.
Fix sentences about the history of the writing or about the document itself with the `remove-meta-narrative` skill, unless rule `writing-documents.md` leaves it out for the kind of document (a changelog states the difference from the previous version on purpose). Finally, polish the document following rule `polishing.md` ("Polish what you wrote before handing it over") in the `writing-rules` skill.

After fixing, have a different reader who does not know the history read the document again; the same reader remembers the earlier version.
Repeat until a reader raises nothing you fix. Stop also when a round raises only problems that your earlier fixes introduced, or when the effort the document warrants is spent, and report what remains.

When a reader raises nothing you fix, apply the same section to the finished document.

## 4. What to report

- How many times you had the document read, and from which points the reader read it.
- The places the reader raised and how you fixed each. For a place you did not fix, the reason.
- What you have not verified (for example: a translation was not read, the actual procedure was not run).
