# Checkpoints: how to check and how to fix

For each checkpoint in the table in SKILL.md, this reference gives what to look for and how to fix it. The fixes are suggestions; choose according to the nature of the skill. When one place matches two or more checkpoints, record both numbers in the findings (for example, a copied command is over-constraining under 3 and misplaced under 8). For overlaps, use 4 for repeated sentences within one skill, 8 for where a fact is placed, and 10 for overlaps between skills.

## 1. Purpose and scope

Look for:
- An opening that does not show what the skill can do, or a body that is only a numbered procedure mixed with other concerns (handing over deliverables, maintaining rule documents, preparing prerequisites).
- Situations the procedure does not cover (one target only, redoing a part, a missing prerequisite) where the agent cannot decide from the purpose. A skill that lists criteria without saying which apply in which situation.

Fix:
- Write the purpose and what the skill can do in the opening. For what it does not cover, write only the boundaries an agent is likely to cross (a neighboring skill's work) and name the skill that covers it.
- Keep a procedure only where the order matters; rewrite the rest as policy.
- If a skill only calls other skills in turn, write the overall purpose and what it hands to and receives from each, and leave the order's details to them.
- Move other concerns to the skill or rule document that covers them, and point to them.

## 2. Generalization

Look for:
- Specific names (people, meetings, organizations, cases, domain identifiers, dates, particular files) in instruction sentences. Such an instruction does not apply when the owner or counterpart changes, or for another target.
- Records of events or origin (what happened, when and from whose feedback a rule came, original wording of feedback) given as the reason for or an example of an instruction.
- Past remarks quoted as examples (the agent looks only for situations that resemble them), or a single example so that the wording fits only its situation.
- In a skill used in several environments, the placement, domain, or people examples of one team or project.

Fix:
- From each event, extract what to avoid and what to achieve, and write that as a purpose. Keep the rule and drop its origin.
- Write people, meetings, and organizations as roles. Put the mapping from roles to current owners in one place in the documents of the repository or project that holds the skill.
- Keep a specific name only where it is part of a calling convention: skill names, tool entries, and headings or naming rules that other people or tools read.
- Put records of events and origins outside the skill (change history, design documents, feedback records). Before deleting one, check whether it exists outside; if not, move it out.
- Keep an example only where a general sentence is easy to misread, written with specific names removed and clearly as an example.
- Move the parts specific to one team or project into that team's skill or documents, and make clear in the multi-environment skill that the environment's rules apply when they exist.

## 3. Degree of constraint

Look for:
- Command lines, options, resolutions, tool call forms, or executable paths. (Follow the repository's rule on where tool definitions are placed. A mechanical check for copied tool usage may look only at executable locations, so look for copied options and call forms yourself.)
- Fixed working folder names, reading order, or choice of tool.
- Numeric targets (counts, sentences, characters, repetitions) that constrain means. Keep a number only when removing it causes trouble, such as a format others read, or when it keeps the agent from over-spending effort (a stopping point for a repeated task) and its purpose is attached.
- Fixed tables, columns, or headings that nobody reads.
- Sentences that constrain how deliverables are written (where things go, how a document opens, the order). They stop the agent from choosing the structure that suits each deliverable. Fixing the form is acceptable only when the user or requester has specified an output format, or others or tools read the deliverable in that format.
- A prohibition where a purpose and policy would do. A prohibition is needed only for what must be avoided: what cannot be undone, what involves other people's work or originals, or what a person's feedback prohibited. It does not say what to do outside the described situation and narrows behavior even around the prohibited words.
- Rules that a tool computes and decides, re-explained in the body (they diverge when the tool changes).
- Means (the command, the order of operations, how to identify the target) instead of purpose. Without the purpose, the agent cannot decide when that means is unavailable or a better one exists.
- Concrete content the agent could copy as a model or that narrows its behavior to match. Judge by what the content does, not how it is marked: quoted phrases, sample data and output in a code block or table, and quoted tool messages all count. Exact text is needed only when the exact characters carry meaning: words matched against input (terms defined in rule documents), output others read under that name (headings, column names), and wording whose exact match is itself a rule. For a format others read, keep what defines its shape (names, allowed values, which are required); when the text states the shape, a sample filled with values adds only values and counts to copy. Quote a tool's message only when the agent must match its wording; otherwise state what happens and what to do next. Example phrasings of requests in a description are checked under checkpoint 14.
- Examples listed in parentheses or with "etc.". The agent takes the listed items as the whole target. List items only when they cover the whole target and which items are included is itself the rule.

Fix:
- Separate what must be kept from fixed choices: the name and shape of output that other people, tools, and skills read (not sample values), authoritative sources, and pitfalls known to occur. For a pitfall, state which action leads to which result, together with what is to be avoided.
- Point to the environment's tool guide (a document collecting how to use tools) for tool usage. For a tool with no entry, include adding one in the fix plan: add it yourself if the guide is in the repository you are rewriting and follow its style; if the guide is in another repository, record a proposed addition as for referrers under checkpoint 15; with no guide, plan where to put tool usage following the environment's documents.
- Tools bundled with the skill (`scripts/`) also get an entry, and the skill and its references do not copy their usage. When a reference is itself the guide to the bundled tools, it states what each tool does and what to do with its results, and leaves exact messages to the tool.
- For a skill whose job is to run a tool, keep in SKILL.md when and why to run it, the arguments that depend on the skill's domain, how to read the results (who gets what back for each warning), and what is decided outside the tool. For rules a tool computes, the tool's entry or code is authoritative; the skill shows only that the tool decides them.
- Rewrite a specified means as the purpose and the state to satisfy. Keep the facts needed to choose a means (what is shared, what can change). Write what the agent decides as a range of choices.
- Rewrite instructions that constrain a deliverable's form as a policy about what the reader should be able to take away.
- For quoted phrases, write the intended meaning in plain sentences, keeping quotation marks where the exact characters carry meaning.
- Replace a list of examples with the condition or property items must satisfy, and numeric targets with what to satisfy.
- Rewrite a prohibition as the purpose it served, stated as policy. Keep prohibitions on what must be avoided, with the reason.

## 4. Needless sentences

Look for, asking of each sentence and phrase whether behavior would change without it:
- Repetition of what the environment's rules (instruction files, rules, user instructions, memory) already decide, such as whether to push, where temporary files go, or the language of replies.
- Instructions for what the agent does anyway (reading the whole file, reporting what it checked).
- The same thing written in two or more places, including files loaded together (SKILL.md and references, skill and rules).
- Decorative phrases, reasons, or evaluations that change nothing. A reason that changes a judgment (what it is meant to avoid) is a purpose; keep it.

Fix:
- Delete them, keeping only the skill's own exceptions to environment rules.
- When a sentence would change behavior but its purpose is already in another sentence, merge it into that one.

## 5. Starting conditions

Look for first steps that decide the target or produce a prerequisite deliverable, especially work another skill covers. Separate finding and reading materials as the skill's own job (for a minutes skill, finding the transcript) from preparing prerequisites (for a review skill, a missing deliverable to review).

Fix:
- State prerequisites (the target, prerequisite deliverables, permissions) as states. If one sentence elsewhere conveys them, no section is needed; a skill without prerequisites writes nothing.
- State the behavior when something is missing (return to the caller, name the skill that prepares it, proceed as far as possible and report what is missing).
- Keep the effort of checking that conditions are met; leave preparing them to the caller.

## 6. Choice of agents

Look for specified subagent kinds, ways to split work, numbers, models, or use of agents in another runtime. Tell apart choices about the environment (how many, which model) from quality rules (two independent reviews, someone other than the author looks).

Fix:
- Write that the calling agent decides the split, number, model, and use of other runtimes. State only the criteria: the amount (number of targets, length of materials), whether an independent view is needed, whether heavy reasoning is needed, the available runtime, and the usage quota.
- Keep quality rules with what each is for (a review not pulled along by the context in which the work was done).
- Keep pitfalls known to occur (an agent that cannot write files should return its result in the body of its reply).

## 7. Handing over context

Does not apply to a skill that calls no subagents. Look for nothing handed over, so each agent searches for the same materials again, or the author's conclusion or expected answer handed over, which removes the point of checking independently.

Fix by writing what is handed over in two groups:
- Shared items: the purpose, where the authoritative material is, the rules to apply, the list of targets, how to treat terms, where writing is allowed, and the form of output. Put them in one file and give each agent its location.
- Withheld: the author's judgment, earlier conclusions, expected findings, anything the agent should find independently, with the reason.

Hand over a checkpoint added in an earlier review as a checkpoint, not as a conclusion.

## 8. Guidance on behavior and environment

Look for:
- Folder structure, file naming rules, or a table of locations written in both SKILL.md and environment documents, or twice within the skill.
- SKILL.md sentences that explain the environment (what is where) instead of the agent's behavior.
- A term defined in this skill that other skills also use (the environment's documents suit the definition better).
- Maintenance procedures for the maker mixed into instructions read every time.
- Repositories, tools, or documents named or given by path, which someone must search for and fix when a name changes.

Fix by placing content as follows:

| What it describes | Where it goes |
|---|---|
| Behavior of the agent that uses the skill (purpose, scope, prerequisites, policy) | SKILL.md |
| Detailed forms, checkpoints, and where examples are, needed only when using this skill | The skill's `references/` |
| A rule that two or more skills treat as authoritative | One place in the `references/` of the skill that covers the deliverable the rule produces, with the others pointing to it. If no skill clearly covers it, the documents of the repository or project |
| Environment rules (folders, names, order of production, definitions of terms of the team or project) | The documents of the repository or project that holds the skill |
| Ways of writing and rules to keep in every session | A place loaded at the start of a session, such as the repository's rules or the project's instruction file |
| How to use and call tools | The environment's tool guide entry if one exists (checkpoint 3); otherwise the environment's documents |
| Tool code | `scripts/` (in the skill, or in the repository's `scripts/`) |
| Maintenance procedures for the maker, decisions and their reasons, rejected options | A README or design document in the skill (a place not read when the skill is used) |
| Origins of rules (original wording and date of feedback, how a rule was decided) and records of events | Records outside the skill (change history, design documents, feedback records) |

- After moving something, point to its destination from SKILL.md.
- When the skill and the repository's or project's documents conflict, handle it as in "Preserving the rules" in SKILL.md.
- Set up sections to fit the content; there is no fixed template, and a section or sentence created to fill one matches checkpoint 4.
- Replace named references with references by role (the repository that holds the skill, the higher-level document the repository follows, the environment's tool guide). Point to a document in the same repository by relative location. Use a name only when the role does not lead to the target.

## 9. Freshness of facts

Check locations, file names, tool behavior, and the way of writing names that tools read against the current folders, documents, and tool code; an outdated fact in one place will not show up as an overlap. Look for:
- Text about a transition period (since when it changed, how it used to be, what to do for old cases), one-time migration steps, or flows no longer used.
- In a skill with an old and a new flow side by side, whether the flow mainly used now (by deliverables made and recent use) is the body.
- Example files that no longer exist or no longer match current rules, and tools that do not work or no longer exist.
- A stated number of listed items or steps, which goes stale when items change.

Fix:
- Correct outdated facts and record in the findings what you checked them against.
- Delete numbers of items or steps and point to the list; keep a number only when it is itself the rule (a limit or count of times).
- Delete text about a finished migration. If it is in progress, make the current flow the body and move the old flow to references, limited to when old deliverables are handled. An unused procedure kept only for comparison goes in a design document or at the end of a reference, marked as unused.
- Point to the latest deliverable that matches current rules as the example, or point by how to find it (the previous round of the same material).

## 10. Consistency between skills

Look for:
- The same rule (how to judge completion, how to align question sentences, how to hand over) or the same tool call in several skills, diverged through wording.
- Among skills that divide work in order of production (where a repository document, such as a table, decides which skill produces what), an earlier skill's output that does not fit a later skill's prerequisites, or a skill that presupposes something produced later.

Fix:
- Make one place authoritative for each rule and point to it from the others (placement follows the table under checkpoint 8).
- Handle conflicts as in "Preserving the rules" in SKILL.md.
- If the order of dependency is reversed, record it in the findings and return to the caller which order to use.

## 11. Loading weight

Look at the size of SKILL.md and the share of sentences needed in every situation (compare with other skills), whether one references file is so large that reading the part you need means reading all of it, and whether the skill says which references to read when.

Fix:
- Move situation-specific detail (criteria per kind of material, rules needed only when requesting a review) into references, and make SKILL.md show which to read in which situation.
- Split large references by situation or target, or put a table of contents and reading guide at the top.

## 12. Execution environment

Look for:
- Dependence on a particular tool's name or on how it is loaded (a call form that exists in only one agent's tools). Follow the repository's rules for writing skills.
- Material that exists on only one PC (personal memory, that PC's settings) used as a source, or values that belong to one PC (connection targets, user paths, PC names).
- Secrets.
- A folder name or `name` that breaks the environment's naming rules.

Fix:
- Write paths relative to the skill's folder. Refer to other skills by name and do not describe how they are loaded.
- Move a rule that relies on personal material to a shared place, or remove it from the sources.

## 13. Irreversible operations

Look for:
- Delete, overwrite, or in-place edit operations that could affect originals, versions people edited, or other sessions' work.
- A target decided by relying on shared things (such as a staging place other sessions also use) that other work can change.
- Safeguards written as means instead of purpose (checkpoint 3), and missing safeguards.

Fix:
- Write what must not be involved and the state to satisfy (handle only your own work; keep it reversible). Keep facts that lead to wrong judgment if unknown, such as that something is shared, and leave the method and commands to the agent.
- Record missing safeguards in the findings. If a judgment about the skill's domain is needed, return it to the caller.

## 14. How the skill gets invoked

Look for:
- A description missing the situations to use the skill (what the user wants to do, which deliverable), the situations not to, or the division of work with neighboring skills.
- A description of only request sentences. The situations narrow to the listed sentences. Example phrasings help when situations are described and the examples only fill them in; deliverables or terms users usually use can be written as words that express situations.
- Descriptions of other skills that could be called for the same request, where it is not settled which is called.
- A scope in the description that disagrees with the body (including after a rewrite).
- A skill that fails when the caller is an automated mechanism or another agent: an instruction from an automated mechanism that overrides the procedure by step number, or an instruction to confirm with the user that makes no sense for a subagent.

Fix:
- Rewrite the description from the purpose and scope in the body, keeping only what is needed to decide whether to call the skill.
- If only request examples are given, extract the situations from them and write those; keep examples only as far as they fill in situations.
- Write the situation on the skill's side where an automated mechanism overrides the procedure, so it holds when step numbers change. Write the party to confirm with as a caller that is not necessarily a person.

## 15. Reference links

Look for:
- Referrers: search the related repository's documents, code (imports and path computations), evaluation scenarios, and generated guides and indexes for the skill's name, section names and numbers, file names in references and `scripts/`, module and function names, and output names. Include table columns that hold section numbers (for example, a feedback record column stating which section a feedback matches).
- Referents: whether the files, sections, examples, and tool output sentences this skill points to still exist. List references that are already broken.
- Whether the section names and numbers of a skill that other skills extend agree with those skills.

Fix:
- If you change a name or number, fix the referrers in the same change. If a referrer is in another repository (including another team's), keep the original name and record a proposed fix in the findings.
- If a section name or number is an agreement, change it only together with its referrers.

## 16. Wording

- Attach a purpose to each instruction, and write the range of choices as a range (follow `references/writing-instructions.md` of the `writing-rules` skill, as in the division of work section of SKILL.md).
- If the environment's documents define words not to use or rewordings, follow them and use words that express the content.
- Define names coined within the skill, or replace them with words that express the content.
- Apply the section for clarify-skill in the `skills.md` of the language pack for the language the target is written in, if any. The language packs are in the `lang/` folder of the `writing-rules` skill. Terms defined by the environment's documents are treated as in "Handling terms" in SKILL.md.
- Rules for how output is written (style or form of documents the skill produces) are domain rules; keep them as they are.

## 17. Format

- Run `scripts/check-frontmatter` on the SKILL.md. It reports a frontmatter that does not parse as YAML, a name that breaks the naming rules or differs from the folder name, and a description that is missing or longer than the 1,024 characters that claude.ai stores. A runtime that cannot read the frontmatter rejects the skill without telling the user why.
- Where you cannot run the script, read the frontmatter. An unquoted value breaks YAML when it contains a colon followed by a space, contains a space followed by `#`, or starts with a character YAML reads as syntax (brackets, braces, `*`, `&`, `!`, `|`, `>` and the like). Also check the environment's own frontmatter rules (other keys, other limits).
- Fix a value that breaks YAML by quoting or rewording it. Rewording a description is also checkpoint 14, so keep what it says about when to use the skill. Shorten a description over the limit by moving details needed only after the skill is chosen into the body.

## Re-reading after a rewrite

Have an agent that does not have the context in which the skill was made read the rewritten skill, and fix the places where it was unsure. Hand over the purpose and the rewritten files, not the files from before the rewrite or the reasons for it (knowing them, the reader would fill in what the text does not say). The review-for-readers skill can be used.

## Delegating several skills

- Apply checkpoints 6 and 7 to your own delegation. Hand over shared items (listed under checkpoint 7) once, and do not hand over what the reviewer should find independently.
- If you delegate rewriting, split the files each agent is responsible for (writes to the same file would collide).
- Choose the number, kind, and model of reviewers by the criteria in checkpoint 6.
