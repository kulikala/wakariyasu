# How to write a README

A README sits at the top level of a repository and publishes a tool externally. Its readers are people deciding whether to try the tool, people installing it, and people starting to use it. They try to learn from the README alone what the tool is and how to set it up for use. Readers jump to the section they need by its name, so use the section names, structure and wording below, which follow the READMEs people maintain.

If the repository has a document that defines how to write its README, read it first and follow it. For the points it does not define, use the policy for each section below.
Use the README part of the document language's `documents.md` for that language's section names and wording. For a section that neither defines, name it with the plainest short noun phrase a reader would look for that content under.

## Versions in several languages

When the README has versions in several languages (README.md and README.ja.md, for example), write each version for readers of its own language, not as a translation of another version. A translated README carries the source language's sentence order, headings and examples. Keep the facts the same in every version: what the tool does, the commands, the requirements and the steps. Choose the section names, the order inside a section, the examples and the wording as a README written in that language would. After changing one version, apply the same change of facts to the others, in each one's own wording.

## Keeping it short to scan

Readers scan a README to decide whether to read on, then look only for the part that applies to them. Keep visible what every reader needs: what the tool does, an example of its output, and which installation method to choose. Fold the details that only some readers need into a `<details>` block whose `<summary>` names what is inside: the steps of each installation method, notes on options, long tables, and background on how the tool works. GitHub shows only the summary until the reader opens it. Leave a blank line after `<summary>…</summary>` so that GitHub renders the Markdown inside the block.

## Markdown that GitHub renders

Write a README with the Markdown GitHub renders, and keep it readable where the same file is shown as plain Markdown.

- Mark a note or warning the reader must not miss with GitHub's alert syntax (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]` or `> [!CAUTION]`, the keyword in capitals). Other viewers show it as a quotation, which still reads. Keep alerts for what changes what the reader does; a page full of them hides the one that matters.
- Write a command without a prompt character and show its output in a separate block marked as `text`, so that the reader can copy the command as it is. Introduce each command with a sentence that says what it does.
- Give every code block its language.
- When there are versions in several languages, link them to each other on the first lines.
- Show a badge only when it answers a question the reader has before reading on.
- Before publishing, check the HTML that GitHub's own Markdown renderer returns for the file (GitHub's Markdown API, in its `gfm` mode). The check sends the file's text to GitHub, so make it only for a README to be published there. A block inside `<details>` or an alert that does not render appears there as its Markdown source rather than as HTML elements.

## Sections

Choose the order and the sections to fit the tool. Readers usually learn what the tool is, check that it works in their environment, install it, and start using it, so follow that order. Do not add a section that does not apply. Move long details to a separate document and link to it from the relevant README section.

Put in one section only the content that matches the section's purpose. Readers jump by section name and read only that section. If content that belongs to another section is mixed in, they will not find it where they looked, and cannot tell whether the section is complete.
When content belongs to another section, write it there and link to it. After writing a sentence, check which section's purpose it matches.

The purpose of each section is as follows.

- Opening description: state what the tool does and show an example of its output, so that readers can judge at once whether it fits their use.
- Features: if the tool has groups of functions that users can use separately (separate commands or modes), list each function's name and what it does. Put the list before the first section that uses the names.
- Strengths: state the properties that are reasons to choose the tool. Specifications such as output formats and options are looked up when using the tool, so put them in the usage section.
- Suitable uses: state what the tool covers and the uses it suits and does not suit. The work users do before and after the tool is part of what it covers, not an unsuitable use.
- Disclaimer: state how to treat the tool's output and whether there is a warranty. For a tool whose output can still contain errors, state what kinds of errors tend to remain and what users should check. Leave legal statements, such as disclaimers of damages, to the license.
- Supported environments: show them in a table so that readers can check what works in their environment. Add rows, marked unsupported, for environments that many people want to use but that are not supported, so that readers can tell.
- Required disk space and additional software: put what readers must check before installing in their own sections. Link to them from other sections instead of repeating them.
- Installation: divide by environment so that readers read only the part for their environment, and state where to run each command. Make the part's name and its first lines show which environment the method is for. Give the comparison of methods only as far as readers need it to choose. When updating or uninstalling takes steps of its own, put them under installation, in parts named for those tasks.
- Usage: state the steps up to running it the first time and the commonly used operations.
- Configuration: state where the settings are kept and, for each setting, its name, the values it takes and its default, so that readers change behavior without reading the source.
- Examples: show complete inputs with their results for the common uses, so that readers can start from the one closest to their case.
- FAQ and Troubleshooting: answer what users ask repeatedly, and for each failure state what users see and how to fix it. Name each entry by the question or the symptom.
- Contributing: state how to report a problem and how to build, test and submit a change.
- License: state the terms of use. Readers look for it at the end.

A README explains the tool the repository provides. For other tools used for installing or running (a package manager, an installer command), show only the command the reader runs and the options that command requires. Show an optional option with a one-phrase note, unless the place is for explaining options. Leave the other tool's conditions and detailed usage to its README, and link to it.

Do not include guidance for using old versions that are no longer maintained. If there are users moving from an old version, include only the steps for moving.

## Wording

Readers who meet translated-sounding phrasing or unfamiliar words trust the document less and may misread it. Choose wording that human-maintained technical documents in the document's language use.

- General words: use words established in technical documents in the document's language, and avoid the phrases that the document language's `documents.md` points to, if any.
- The tool's words: readers compare the words that appear in the tool's commands, screens, and output with what they see on the screen. Use those words unchanged, and give their meaning where they first appear.
- The writer's coined names: a name the writer gave during the work, which is neither a word of the tool nor a general word, means nothing to readers who did not see the work. Do not use it. Replace it with a general word that states the content. To check that the replacement keeps the meaning, restate it in another language, and compare that restatement with what the name meant in the work. If they differ, choose another word.
- Section names: use names that READMEs in the document's language use. A name translated word for word from another language's heading is not seen in READMEs in the document's language.
- Names of work sections and subsections: name the sections and subsections where readers do things, such as installing and configuring, with the names readers are used to in READMEs in the document's language. Use the same word in the body as in the heading.
