---
name: clarify-skill
description: Review a skill (SKILL.md, references, and the guidance for bundled tools) as instructions for agents, and plan how to fix it (rewrite it when asked). Checks whether the skill loads (its frontmatter parses), whether an agent reading it can decide from its purpose, whether it over-constrains or contains needless sentences, and whether each piece sits in the right place. Use it when asked to review a skill, generalize it, rewrite a skill that has turned into a procedure, or review several skills. It does not draft a skill from a request; it reviews one that is written, a new one included. Also use it, without being asked, after writing or changing a skill, before remove-meta-narrative and review-for-readers. To polish a SKILL.md only as a general document from the reader's viewpoint, use review-for-readers. To remove only meta-narrative, use remove-meta-narrative. Also applies when the user says the same thing in another language.
---

# Purpose of the review

A skill takes up the agent's context every time it is loaded, and it decides how that agent behaves. The review makes sure an agent reading the skill understands its purpose and scope, and can choose behavior that fits the purpose in situations the skill does not describe. A skill that spells out procedures, tools, events, and numbers leaves behavior undefined outside those situations.

This skill changes how the reviewed skill's instructions are written and where they are placed, and its main fix is removing over-constraint. An instruction over-constrains when a capable agent that knows the skill's goal and the purpose of the instruction would reach a result that meets the goal without it. The test is whether the result still meets the goal, not whether behavior would differ: a detailed instruction always changes behavior, by narrowing it.

A skill's contract is its goal, its constraints, and its completion condition with what shows that it holds. A constraint is what must hold whichever means the agent chooses. Everything else in a skill is means. The contract is written in the skill, and the agent that uses the skill reads it.

A record of agreements, by contrast, is kept outside the skill and read only by whoever reviews or rewrites the skill. It lists places in the skill that the user decided reviews leave as they are, and adds nothing to what the skill tells its agent. If one exists, read it before the review and leave the places it lists untouched. A missing part of the contract that the caller supplies goes into the skill. An entry goes into the record only when the user explicitly decides that a place the review flagged stays as it is; if no record exists, the fix plan proposes a location for one and that the repository's development documents name it. How to write the record is in `references/agreements.md` of the `writing-rules` skill.

The caller is the user who asked for this skill or the agent that invoked it.

The rules to apply are in the repository's or project's instruction files and development documents (where skills, tools, and rules are placed and how they are written), and in the higher-level documents the repository follows. When no rules for writing skills can be found, use the guidance in `references/writing-instructions.md` of the `writing-rules` skill and the "Condition to meet" column of the checkpoint table below.

## Division of work with review-for-readers and remove-meta-narrative

review-for-readers rereads a document meant for people from the viewpoint of a reader who did not follow its history. remove-meta-narrative removes sentences in which a document talks about itself or how it was made. This skill reads the skill as instructions for agents: whether the contract can be read, whether it over-constrains, and whether each piece is in the right place.

- Checkpoints 1, 3, 4, 8, and 16 overlap with `writing-instructions.md`; follow it for them.
- The records of events and origins in checkpoint 2, and the writer's coined names in checkpoint 16, also overlap with meta-narrative and reader-stuck places. Fix meta-narrative with remove-meta-narrative and reader-stuck places with review-for-readers.

## The contract alone

Judge the skill as a whole before the checkpoints. Read its contract, set the rest aside, and ask what an agent that holds only the contract would lack to meet the completion condition. Only that comes back: as a constraint, as part of the completion condition, or as knowledge the agent does not have and cannot find out. The rest goes, whatever reason it carries. Asked of one sentence at a time, the question lets procedures pass, because each step has a reason and seems needed while the other steps stand.

Whoever wrote the skill finds a reason for each part of it. What shows that nothing more is needed is therefore the answer of a separate agent that was given only the contract.

## Checkpoints

Apply every checkpoint. For a checkpoint that does not fit the target, state that it does not apply and why. Read the skill's contract first (checkpoint 1); checkpoints 3, 4 and 7 are judged against it. The exceptions to each condition and what is known to go wrong are in `references/skill-checkpoints.md`. Checks specific to a language are in the `skills.md` of the pack for the language of the target (see checkpoint 16). For checkpoint 17, run `scripts/check-frontmatter` on each SKILL.md; where you cannot run it, check the same conditions by reading the frontmatter. Report a failure of checkpoint 17 first.

| # | Checkpoint | Condition to meet |
|---|---|---|
| 1 | Contract | The opening lets an agent read the skill's contract: the goal (what the skill is for, what it covers, and any boundary that is easy to cross), the constraints, and the completion condition. The completion condition includes what shows that it holds, and that is not the impression of whoever did the work. For a step repeated until something holds, the condition also says when to stop otherwise, and what remains is returned to the caller. In situations the skill does not describe, the agent can choose behavior from the contract |
| 2 | Generalization | The skill works outside the situations it describes. It has no specific names, events, or records of origin; its sentences state purposes drawn from events. People, meetings, and organizations are written as roles, and the mapping from roles to current owners is in the repository's or project's documents |
| 3 | Degree of constraint | What the contract does not fix is means and is left to the agent: tool choice and options, working folder names, reading order, counts and lengths. A means is over-constraint unless it has a reason to stay from "What a rewrite removes and keeps". The skill states how its deliverables are written as a policy about what the reader should be able to take away, except for an explicitly specified output format and output that others read. Concrete content the agent could copy appears only where the exact characters matter. Prohibitions are used only for what must be avoided, not to repeat what the contract conveys |
| 4 | Needless sentences | Each sentence and phrase serves the contract or a judgment the agent has to make. A sentence that changes no behavior when dropped goes; a sentence that does change behavior is then judged for over-constraint under checkpoint 3. The skill does not repeat what the environment already decides or what agents do anyway |
| 5 | Starting conditions | A skill that needs prerequisites states them as conditions. The work of preparing them is not in the procedure. The behavior when a prerequisite is missing is clear. Work that does not fit in one conversation says where an agent joining midway finds the decisions, rejected options and progress |
| 6 | Choice of agents | The skill does not specify the type, number, or model of subagents or agents in other runtimes. It states criteria for choosing. Quality rules such as getting an independent review stay, together with their purpose |
| 7 | Handing over context | What the skill hands to an agent it calls is a brief (the goal, the constraints, and what shows that the work is done) and the shared facts, separated from what is withheld so that the agent finds it independently. Shared items are handed over once |
| 8 | Guidance on behavior and environment | SKILL.md describes behavior. It points to environment documents for environment rules. For how to use tools, it points to the environment's tool guide (a document that collects how to use tools in one place) if one exists. Other repositories, tools, and documents are referred to by role, not by name |
| 9 | Freshness of facts | The environment facts the skill states (locations, tool behavior, file names, paths of examples) match the current documents, tools, code, and folders |
| 10 | Consistency between skills | Several skills do not copy the same rule. One place is authoritative and the others point to it. For skills that run in sequence, the prerequisites and outputs fit together |
| 11 | Loading weight | SKILL.md, which is read every time, holds only what every situation needs. Details needed only in some situations are in references, and the skill says when to read each reference |
| 12 | Execution environment | The skill works as written in every runtime it is meant for. It does not depend on a specific tool's name, on how the skill is loaded, or on material that exists only on one PC. It has no secrets |
| 13 | Irreversible operations | Operations that delete, overwrite, or edit in place touch only the agent's own work, not shared things (a staging place that other sessions also use, originals, files that people edited). For an operation whose result stays outside the session (something sent, published or created outside it), the skill says what shows that it is already done, so that resumed or redone work does not repeat it |
| 14 | How the skill gets invoked | The description states, as situations, when to use the skill, when not to use it, and how it divides work with neighboring skills. It does not contradict the body. Example phrasings of requests are added only as far as they help choose the skill by filling in situations. The skill works whether the caller is a person, an automated mechanism, or another agent |
| 15 | Reference links | After a rewrite, both the places that refer to this skill (referrers) and the places this skill refers to (referents) still connect. The links include documents, code imports and paths, column numbers in tables, and evaluation scenarios |
| 16 | Wording | Each sentence has one point. The skill has no names coined by the writer |
| 17 | Format | The skill loads in every runtime it is meant for: the frontmatter parses as YAML, the name follows the naming rules and matches the folder, and the description fits the length the runtimes store |

## What a rewrite removes and keeps

A detailed instruction in the reviewed skill stays only for one of these reasons:

- It is part of the contract: the goal, what cannot be undone or affects other people's work or originals, the authoritative sources, and the completion condition.
- Other people or tools read its exact characters or shape.
- The record of agreements lists it.
- It is knowledge that the agent does not have and cannot find out in its work, or would find out only after the harm.

Every other means is over-constraint: remove it, or reduce it to the purpose it served. A rule that came from an observed failure or a person's correction is judged the same way: what was wrong with the result goes into the completion condition or a constraint, and the step that would have avoided it goes. Remove it altogether when the failure came from something the agent could not see or do, which no sentence fixes. Moving a detail to a reference lightens SKILL.md (checkpoint 11) but does not fix over-constraint, so a detail moves only after it passes checkpoints 3 and 4. When you cannot tell whether a detail has one of these reasons, propose removing it and mark it as uncertain, so that the caller decides.

A rewrite leaves the skill's contract unchanged, except where the request changes it, and nothing leaves unannounced: each rule of the original is kept with its reason, moved to a named destination, or reduced or deleted with its reason. A sentence whose content already exists at the destination is also deleted. For a review only, change nothing and return that account of each rule as proposals.

When rules conflict, a later decision (a newer instruction, or a decision the user made) or a primary source (the original document that set the rule) may settle it. When a later decision settles it, follow it and record in the findings what you used. If neither can settle it, do not pick one: return both rules to the caller, side by side.

## Rewriting

When you rewrite a skill, read `references/rewrite-guarantees.md`: what the rewrite guarantees to the caller, what is known to go wrong, and the evidence to return.

## What to return

- The skill's contract as read from the skill, the parts it lacks, and what an agent that holds only the contract would lack
- The verdict (no fix needed / partial fix / rebuild), findings per checkpoint (the reason for each checkpoint that does not apply), and the fix plan
- The over-constraint to remove or reduce, each with the purpose it served; each detail kept, with its reason; and where each original rule goes
- Reference links (referrers and referents)
- What the caller must decide (such as a missing part of the contract, or conflicts between rules that cannot be settled)
- Candidate checkpoints: a checkpoint that is not in the table and seems to apply to other skills too. Report it when you notice it during the review
- After a rewrite: the rewritten skill and the evidence listed in `references/rewrite-guarantees.md`

## Handling terms

When a term seems worth rewording but the environment's documents define it and people use it, keep it, so that it matches the section names other documents refer to.
