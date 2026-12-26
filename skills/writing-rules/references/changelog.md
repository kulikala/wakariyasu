# How to write a changelog

The changelog of a published tool (CHANGELOG, release notes) is the news of a version for the people who use the tool or are considering it. They use the tool without seeing inside it, and scan the changelog to grasp what is different for them: what they can now ask for, what they will notice, what they have to do. How the tool works and how to use it are in its README.

Write a version's section from what its users meet in it, not from the changes made to the tool. A change is the developer's unit: a section built from the commits, or extended with each of them, is a record of the work, even when every line speaks of a result. When the version changes again before its release, write the section anew from the version as it then stands.

- An entry is one thing a user would tell another user about the version, in one short sentence.
- Changes that serve one aim are one entry, which states the aim. What the tool, or an agent it directs, does to reach the aim stays out, whatever the subject of the sentence is.
- A new skill, command or feature is one entry: what it lets the user do. Its details are not changes, because the user never had it without them.
- What a user would not notice has no entry, unless they must act on it. When they cannot go on using the tool without doing something, the entry says what to do.
- A fix says what was fixed. When or under what conditions the fault occurred belongs in it only where users need that to tell whether it affected them.
- For usage, an entry links to the section of the README or guide that holds it.

The section is right when someone who has read nothing else can say in one sentence what the version brings, and every entry is something they would notice, ask for or act on.

## Format

Follow [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) for the form and [Semantic Versioning](https://semver.org/) for version numbers.

- Divide a version's entries under subheadings by the Keep a Changelog types of change, without a subheading for a type that has no entries. Use the subheading names and phrasing that human-maintained changelogs in the document's language use, and the changelog part of that language's `documents.md` when it has one.
- The first version has nothing to differ from: its section is one line saying it is the first release, with a link to the tool's README.
- Changes before a release stand under an "Unreleased" heading. At the release, change that heading to one with the version number and release date, in the heading form the changelog or the development guide defines, and update the Markdown link definitions for the version headings if the changelog ends with them.
- When the changelog is kept as one file per language, give every file the same versions and entries, each written in the wording of its own language rather than translated word for word.
