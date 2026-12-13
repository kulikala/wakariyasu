---
name: clarify-skill
description: Review a skill (SKILL.md, references, and the guidance for bundled tools) as instructions for agents, and plan how to fix it (rewrite it when asked). Checks whether the skill loads (its frontmatter parses), whether an agent reading it can decide from its purpose, whether it over-constrains or contains needless sentences, and whether each piece sits in the right place. Use it when asked to review a skill, generalize it, rewrite a skill that has turned into a procedure, or review several skills. It does not draft a skill from a request; it reviews one that is written, a new one included. Also use it, without being asked, after writing or changing a skill, before remove-meta-narrative and review-for-readers. To polish a SKILL.md only as a general document from the reader's viewpoint, use review-for-readers. To remove only meta-narrative, use remove-meta-narrative. Also applies when the user says the same thing in another language.
---

# Purpose of the review

A skill takes up the agent's context every time it is loaded, and it decides how that agent behaves. The review makes sure an agent reading the skill understands its purpose and scope, and can choose behavior that fits the purpose in situations the skill does not describe. A skill that spells out procedures, tools, events, and numbers leaves behavior undefined outside those situations, and its instructions go stale when tools or the environment change.

This skill changes only how instructions are written and where they are placed. Domain rules in the skill (what counts as authoritative, what was decided after a person's feedback) are kept or moved to the right place.

The caller is the user who asked for this skill or the agent that invoked it.

The rules to apply are in the repository's or project's instruction files and development documents (where skills, tools, and rules are placed and how they are written), and in the higher-level documents the repository follows. When no rules for writing skills can be found, use the guidance in `references/writing-instructions.md` of the `writing-rules` skill and the "Condition to meet" column of the checkpoint table below.

If the repository or project holding the skill has a record of constraints agreed with the user, read it, and do not flag a constraint in it even when it matches a checkpoint. When you agree a new constraint with the user during a review or rewrite, add it to the record; if no record exists, include in the fix plan where to put one.

## Division of work with review-for-readers and remove-meta-narrative

review-for-readers rereads a document meant for people from the viewpoint of a reader who did not follow its history. remove-meta-narrative removes sentences in which a document talks about itself or how it was made. This skill reads the skill as instructions for agents: whether the purpose comes across, whether it over-constrains, and whether each piece is in the right place.

- Checkpoints 3, 4, 8, 16, and 18 overlap with `writing-instructions.md`. Follow it for the purpose of each instruction, the range of choices left open, removing sentences that change nothing when dropped, whether text is the right place for a rule, and when a repetition stops.
- The records of events and origins in checkpoint 2, and the writer's coined names in checkpoint 16, also overlap with meta-narrative and reader-stuck places. Fix meta-narrative with remove-meta-narrative and reader-stuck places with review-for-readers.
- This skill covers what readability checks do not find: purpose, scope, placement, execution environment, and how the skill gets invoked.

## Checkpoints

Apply every checkpoint. For a checkpoint that does not fit the target, state that it does not apply and why. The exceptions to each condition and what is known to go wrong are in `references/skill-checkpoints.md`. Checks specific to a language are in the `skills.md` of the pack for the language of the target (see checkpoint 16). For checkpoint 17, run `scripts/check-frontmatter` on each SKILL.md; where you cannot run it, check the same conditions by reading the frontmatter. A skill that fails checkpoint 17 does not load at all, so report it first.

| # | Checkpoint | Condition to meet |
|---|---|---|
| 1 | Purpose and scope | The opening shows what the skill is for and what it can do. If there is a boundary that is easy to cross, the opening also shows what the skill does not cover. In situations the procedure does not cover, the agent can choose behavior from the purpose |
| 2 | Generalization | The skill works outside the situations it describes. It has no specific names, events, or records of origin; its sentences state purposes drawn from events. People, meetings, and organizations are written as roles, and the mapping from roles to current owners is in the repository's or project's documents |
| 3 | Degree of constraint | Conditions that make the agent's work easier remain: the name and shape of output that others read, the authoritative sources, and pitfalls known to occur. What the agent should decide is left to it: tool choice and options, working folder names, reading order, counts and lengths. The skill states purposes and the state to satisfy, not means. The skill states how its deliverables are written as a policy about what the reader should be able to take away, except for an explicitly specified output format and output that others read. Concrete content the agent could copy (quoted phrases, sample data or output in a code block or a table, quoted tool messages) appears only where the exact characters matter. For output that others read, the shape is fixed, not sample values. Prohibitions are used only for what must be avoided, not to repeat what a purpose and policy convey |
| 4 | Needless sentences | Without any sentence or phrase, behavior would change. The skill does not repeat what the environment already decides (instruction files, rules, user instructions) or what agents do anyway |
| 5 | Starting conditions | A skill that needs prerequisites states them as conditions. The work of preparing them is not in the procedure. The behavior when a prerequisite is missing is clear |
| 6 | Choice of agents | The skill does not specify the type, number, or model of subagents or agents in other runtimes. It states criteria for choosing. Quality rules such as getting an independent review stay, together with their purpose |
| 7 | Handing over context | What is shared with the agents the skill calls is separated from what is withheld so that those agents find it independently. Shared items are handed over once |
| 8 | Guidance on behavior and environment | SKILL.md describes behavior. It points to environment documents for environment rules. For how to use tools, it points to the environment's tool guide (a document that collects how to use tools in one place) if one exists. Other repositories, tools, and documents are referred to by role, not by name. The same fact does not appear twice within the skill or between the skill and environment documents |
| 9 | Freshness of facts | The environment facts the skill states (locations, tool behavior, file names, paths of examples) match the current documents, tools, code, and folders. The body has no text about a transition period or a flow that is no longer used |
| 10 | Consistency between skills | Several skills do not copy the same rule. One place is authoritative and the others point to it. For skills that run in sequence, the prerequisites and outputs fit together |
| 11 | Loading weight | SKILL.md, which is read every time, holds only what every situation needs. Details needed only in some situations are in references, and the skill says when to read each reference |
| 12 | Execution environment | The skill works as written in every runtime it is meant for. It does not depend on a specific tool's name, on how the skill is loaded, or on material that exists only on one PC. It has no secrets |
| 13 | Irreversible operations | Operations that delete, overwrite, or edit in place affect only the agent's own work. They do not affect shared things (a staging place that other sessions also use, originals, files that people edited). For an operation whose result stays outside the session (something sent, published or created outside it), the skill says what shows that it is already done, so that resumed or redone work does not repeat it |
| 14 | How the skill gets invoked | The description states, as situations, when to use the skill, when not to use it, and how it divides work with neighboring skills. It does not contradict the body. Example phrasings of requests are added only as far as they help choose the skill by filling in situations. The skill works whether the caller is a person, an automated mechanism, or another agent |
| 15 | Reference links | After a rewrite, both the places that refer to this skill (referrers) and the places this skill refers to (referents) still connect. The links include documents, code imports and paths, column numbers in tables, and evaluation scenarios |
| 16 | Wording | Each sentence has one point. Each instruction has its purpose. The skill has no names coined by the writer |
| 17 | Format | The skill loads in every runtime it is meant for: the frontmatter parses as YAML, the name follows the naming rules and matches the folder, and the description fits the length the runtimes store |
| 18 | Completion and continuation | The skill states the end state of its work and what shows that it holds, other than the impression of whoever did the work. A step repeated until something holds also says when to stop otherwise (the effort allowed is spent, a round makes no progress) and returns what remains to the caller. Work that does not fit in one conversation says where an agent joining midway finds the decisions, rejected options and progress |

## Preserving the rules

A rewrite loses no rule: each rule of the original is kept, moved to a named destination, or deleted for a stated reason. For a review only, change nothing; return the rules that must not be dropped when generalizing, with proposed destinations. Delete only sentences that match checkpoint 4, sentences whose content already exists at the destination, and facts that no longer match the current tools or folders. When you cannot tell whether behavior would change without a sentence, read the record of agreed constraints and, where the repository keeps a history, the change that first introduced it. Keep the sentence only if you still cannot tell.

When rules conflict, a later decision (a newer instruction or agreement) or a primary source (the original document that set the rule) may settle it. When a later decision settles it, follow it and record in the findings what you used; the content of the rule does not change. If neither can settle it, do not pick one: return both rules to the caller, side by side.

## Rewriting

When you rewrite a skill, read `references/rewrite-contract.md`: what the rewrite guarantees to the caller, what is known to go wrong, and the evidence to return.

## What to return

- The verdict (no fix needed / partial fix / rebuild), findings per checkpoint (the reason for each checkpoint that does not apply), and the fix plan
- The rules to keep (conditions, criteria, and exceptions that must not be lost when generalizing) and where each original rule goes
- Reference links (referrers and referents)
- What the caller must decide (such as conflicts between rules that cannot be settled)
- Candidate checkpoints: a checkpoint that is not in the table and seems to apply to other skills too. Report it when you notice it during the review
- After a rewrite: the rewritten skill, the changes at the destinations, and the evidence listed in `references/rewrite-contract.md`

## Handling terms

When a term seems worth rewording but the environment's documents define it and people use it, keep it, so that it matches the section names other documents refer to.
