---
name: writing-rules
description: Holds the rules of the wakariyasu plugin (how to write replies to the user, how to write documents, and how to polish text before handing it over), the references the rules point to (how to write decision questions, instructions for agents, READMEs, changelogs, and the labels and messages of a product), and the language packs with what applies only when writing in a given language, chosen by the language of what you write. Use it when you write a reply to the user or a document and the text of the rules is not in the conversation. Read the rules and references that apply to what you write. Other wakariyasu skills also open the rule, reference, and language pack files from this skill's folder. It also applies when the user says the same thing in another language.
---

# Purpose of this skill

wakariyasu is a plugin that makes the replies and documents agents write understandable to people who did not follow the work: the user, and people and agents who read a document later. The rules, references, and language packs are in the folder that contains this SKILL.md (the "skill's folder" below).

## Rules

Follow every rule that applies to what you write, every time. They are in `rules/`. A commit message is a document, so it follows `writing-documents.md` and `polishing.md`.

| File | When to follow it |
|---|---|
| `writing-to-user.md` | A reply to the user (a report, a decision question, an answer to a question) |
| `writing-documents.md` | A document other than a reply that people or agents read (a README, specification, SKILL.md, commit message, PR description, and so on) |
| `polishing.md` | Polishing a reply or document before you send it to the user or save it to a file to hand to people |

## References

Read a reference when a rule tells you to. They are in `references/`.

| File | When to read it |
|---|---|
| `asking.md` | Writing a question that asks the user to decide |
| `writing-instructions.md` | Writing instructions that an agent reads, such as a skill, a rule, or a prompt |
| `readme.md` | Writing or revising the top-level README of a repository that publishes a tool externally. An unpublished README follows only `writing-documents.md` |
| `changelog.md` | Writing or revising the changelog of a published tool (CHANGELOG, release notes) |
| `ui-text.md` | Writing or revising the text that a product shows the people who use it: the labels, messages and help of a screen or a command |
| `agreements.md` | Writing or revising a record of agreements (places in instructions that reviews leave as they are) |

## Language packs

A language pack holds what applies only when writing in one language. Packs are in `lang/<code>/`, where `<code>` is the ISO 639-1 code.

Choose the pack for each thing you write by the language of that thing, not of the conversation, so one turn can need two packs. Read only the pack file for its kind, unless its text is already in the conversation. If the folder for the language does not exist, only the rules apply, and a missing file adds nothing.

| File | Read it when you write | Holds |
|---|---|---|
| `reply.md` | A reply to the user | The register of replies and the checks to add when polishing a reply |
| `documents.md` | A document: a README, specification, SKILL.md, commit message, and so on | How to choose register and notation for each kind of text, the checks to add when polishing a document, and the names readers expect (README sections, changelog subheadings) |
| `skills.md` | Text for a wakariyasu skill | Additions for each skill, one section per skill name |

Do not open `labels.json` and `asking-template.md` to look up words; tools fill them in.

### Fixed words

Headings, column names and state words are filled in by tools. Do not translate them or look them up in a table. For a decision question, take `lang/<code>/asking-template.md` for the language of the question and use its words as printed. For a status report, the session-status skill gives its own filled template.

For a language that has no pack, run `python3 -B scripts/asking-skeleton --init <code> -o <file>`, which writes the English words as JSON. Translate the values and keep the words in braces. Then run `python3 -B scripts/asking-skeleton --lang <code> --labels <file>`, which prints the template and stops with a one-line message when a key is missing or unknown or a word in braces was dropped.

## How to tell whether the files are already loaded

In Claude Code with the wakariyasu plugin installed, the text of the rules and of `asking.md` is loaded at the start of the session, with a list of the language packs and their paths. The pack files are not loaded.

Every file starts with a heading on its first line. If the conversation contains the text of a file you need, do not read it again. Otherwise (the plugin is not installed, or the agent is not Claude Code), read it from the skill's folder before you write.
