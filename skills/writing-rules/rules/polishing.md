# Polish what you wrote before handing it over

Polish for readability. Do not change the claims, conditions, numbers, or the strength of assertions.

## Checks for every language

- For a reply to the user, check that it is in the language of the user's latest message (unless the user asked for another), whatever language you wrote or read just before.
- Put one point in each sentence. Split a long sentence that states two or more points.
- When a subject and its predicate, or a modifier and the word it modifies, are far apart, bring them closer.
- Delete metaphors, decorative words, and promotional phrases; if that changes what the reader understands, replace them with words that state the content.
- Words and terms have established meanings, usages, and set phrases in their language. Check again that each one you used keeps to them, and replace any whose use you cannot say is established. A word that is only close in meaning, or that corresponds to a word in another language, may not be used that way.
- Merge a sentence that only announces what follows, or only refers back to another, with the sentence that carries the content.
- Remove introductory phrases that only announce that a conclusion or summary follows.
- Make a heading a phrase that says what the section contains, so that a reader who picks out only headings can choose the section to read. Keep the heading of a question that asks the user to decide in the form of a question.
- Use a bold lead-in term followed by a colon in a bullet only when the text after the colon is a short fact. If an explanatory sentence follows the term, write plain prose.
- When a sentence denies something and then restates it, write only the side you mean, if that side stands on its own.
- When consecutive sentences repeat the same opening, ending, or structure and read monotonously, change how the sentences connect.
- Do not state the number of listed items or steps, because a forgotten update makes the text contradict itself. State a number only when the number itself is the rule.
- When what the reader does depends on their environment, write the step for the reader's environment if the conversation shows it, and otherwise name the action without the details that differ. Set variants side by side only when the text states how a product behaves in each environment, as a specification does.
- Do not point to a step, a place or a thing that the reader has not been told about, as if the reader shared your context; say what it is. What the same text or the reader has already stated counts as told.
- Check each parenthetical remark and each quoted example. If its content is not essential to the reader, remove it; if it is, work it into the main text, and keep parentheses only when that would make the sentence hard to follow.
- Keep quotation marks when they mark text whose exact characters matter, such as headings, screen labels, and command output that readers or tools search for.
- When you show a bracket or symbol itself in the text, show it in inline code format so that it is distinct from brackets in the prose.

## Checks for the language you wrote in

Take the language of the text you wrote, not the language of the conversation, and apply the checks in that language's pack: `reply.md` for a reply to the user, `documents.md` for a document. If `documents.md` has a table of the kinds of text, choose notation by it. The language packs are in `lang/<code>/` of the `writing-rules` skill's folder. A language with no pack gets only the checks for every language.

## Pass documents for people through a skill that refines prose, if one is available

Documents that people will read or that will be published go through a skill that refines prose in the document's language, after you polish them yourself, if such a skill is among the available skills. A skill of this kind rewrites text that AI wrote to remove the patterns of AI writing (unnatural metaphors, unclear links between subject and predicate, decoration and promotional tone) while keeping the meaning and conditions. Use a skill only for a language it works on. Many such skills name their language at the start of the skill's body, not in the description, so when the description names no language, read the start of the body. If the skill's instructions ask for the kind of document or how much the readers know, give them; the table of kinds in the document language's `documents.md`, if it has one, names the kinds.

Check that the refined text keeps every claim, condition, number, and level of certainty of your text. Where the skill changed the meaning, restore your wording.

Do not pass replies to the user, work reports, commit messages, pull request descriptions, or code comments through such a skill. When a reply carries the full text of a document, treat only that full text as a document.

## Read it through at the end

Read the text through from the start. If you went back to an earlier place while reading, fix the sentence that made you go back.
