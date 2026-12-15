# Checkpoints: exceptions and what is known to go wrong

When one place matches two or more checkpoints, record every number in the findings. For overlaps, use 4 for repeated sentences within one skill, 8 for where a fact is placed, and 10 for overlaps between skills.

## 1. Contract

- A completion condition stated in the section where the work ends (finishing, handing over, the form of the result) counts as readable; the opening need not repeat it.
- The constraints include the name and shape of output that others read, the authoritative sources, and what must be avoided because it cannot be undone or affects other people's work.
- A part of the contract that the skill does not have (a goal, a constraint, a completion condition or its stopping condition) is a decision about the skill's domain: the findings name it and the caller supplies it. Neither a review nor a rewrite invents one.
- The completion condition and what shows it are stated as conditions; meeting them does not require adding a step that orders the agent to check its own work.
- A skill whose work ends in one reply, or whose end state is the reply itself, needs no completion condition.
- A procedure stays only where the order matters, that is, where a later step reads the result of an earlier one; the rest is policy.
- A skill that only calls other skills in turn states the overall goal and what it hands to and receives from each, and leaves the details of the order to them.

## 2. Generalization

- A record of origin is deleted only if it exists outside the skill; otherwise it moves first to a record outside the skill (see the table in 8).
- A specific name stays where it is part of a calling convention: skill names, tool entries, and headings or naming rules that other people or tools read.
- In a skill used in several environments, what is specific to one team or project belongs in that team's skill or documents, and the skill says that the environment's rules apply where they exist.

## 3. Degree of constraint

How the reasons to keep a detail (SKILL.md, "What a rewrite removes and keeps") apply:

- A number stays when others read it in that form, or when it is the stopping point of repeated work and carries its purpose.
- A rule that a tool computes is authoritative in the tool's entry or code; the skill shows only that the tool decides it.
- In a skill whose job is to run a tool, what stays is when and why to run it, the arguments that depend on its domain, how to read the results (who gets what back for each warning), and what is decided outside the tool.
- For tools bundled with the skill (`scripts/`), the tool guide entry stays and the skill does not copy their usage. A reference that is itself the guide to the bundled tools states what each tool does and what to do with its results, and leaves exact messages to the tool.

When judging:

- A script that searches a skill for copied tool usage may look only at executable locations, so look for copied options and call forms yourself.

## 4. Needless sentences

- A reason that changes a judgment (what it is meant to avoid) is a purpose; keep it.
- The skill's own exceptions to environment rules are constraints and stay.

## 5. Starting conditions

- Finding and reading materials is the skill's own job (a minutes skill finds the transcript). Preparing a prerequisite deliverable that another skill produces (a missing deliverable to review) is not.
- Where state is kept follows the environment's documents when they name a place; otherwise the skill says where, without fixing names or formats (checkpoints 3 and 8). A place the skill does not have is asked of the caller, as a missing part of the contract is (see 1).

## 6. Choice of agents

- Quality rules stay with what each is for (a review not pulled along by the context in which the work was done).

## 7. Handing over context

- Withheld: the author's judgment, earlier conclusions, and expected findings, so that the agent finds them independently. The skill states why.
- A checkpoint added in an earlier review is handed over as a checkpoint, not as a conclusion.

## 8. Guidance on behavior and environment

Where content goes:

| What it describes | Where it goes |
|---|---|
| Behavior of the agent that uses the skill (purpose, scope, prerequisites, policy) | SKILL.md |
| Detailed forms, checkpoints, and where examples are, needed only when using this skill | The skill's `references/` |
| A rule that two or more skills treat as authoritative | One place in the `references/` of the skill that covers the deliverable the rule produces, with the others pointing to it. If no skill clearly covers it, the documents of the repository or project |
| Environment rules (folders, names, order of production, definitions of terms of the team or project) | The documents of the repository or project that holds the skill |
| Ways of writing and rules to keep in every session | A place loaded at the start of a session, such as the repository's rules or the project's instruction file |
| How to use and call tools | The environment's tool guide entry if one exists (checkpoint 3); otherwise the environment's documents |
| Tool code | `scripts/` (in the skill, or in the repository's `scripts/`) |
| A rule that must hold every time and can be judged mechanically | A mechanism in the environment (a check, a hook, a permission, the tool itself); the skill says only that it exists and how to treat its result |
| Maintenance procedures for the maker, decisions and their reasons, rejected options | A README or design document in the skill (a place not read when the skill is used) |
| Origins of rules (original wording and date of feedback, how a rule was decided) and records of events | Records outside the skill (change history, design documents, feedback records) |

- For a rule that belongs in a mechanism the environment does not have, the fix plan proposes the mechanism to the caller.
- A term defined in this skill that other skills also use belongs in the environment's documents.
- A document in the same repository is pointed to by relative location. A name is used only when the role does not lead to the target.

## 9. Freshness of facts

- When an old and a new flow sit side by side, the flow mainly used now (by deliverables made and recent use) is the body.
- A stated count of items or steps goes stale; a count stays only when it is itself the rule.
- While a migration is in progress, the old flow goes to references, limited to when old deliverables are handled.
- An unused procedure kept only for comparison goes in a design document or at the end of a reference, marked as unused.
- An example points to the latest deliverable that matches the current rules, or says how to find it.

## 10. Consistency between skills

- A reversed order of dependency between skills that run in sequence is recorded in the findings, and the caller decides which order to use.

## 12. Execution environment

- Paths are written relative to the skill's folder. Other skills are referred to by name, without describing how they are loaded.

## 13. Irreversible operations

- The fact that something is shared (a staging place other sessions also use) stays in the skill, because without it the agent misjudges what it may touch.
- A missing safeguard goes in the findings; when adding it needs a judgment about the skill's domain, the caller decides.

## 14. How the skill gets invoked

- An instruction from an automated caller that overrides the procedure by step number breaks when the steps change; state the situation on the skill's side.
- Confirmation with the user means nothing to a subagent; name the party to confirm with as a caller that is not necessarily a person.
- Deliverables and terms that users usually use can stand in a description as words that express situations.

## 15. Reference links

- Referrers hide in imports and path computations in code, evaluation scenarios, generated guides and indexes, and table columns that hold section numbers (a feedback record column stating which section a feedback matches).
- A referrer in another repository (including another team's) keeps the old name, and the findings carry a proposed fix.

## 16. Wording

- Apply the section for clarify-skill in the `skills.md` of the language pack for the language the target is written in, if any. The language packs are in the `lang/` folder of the `writing-rules` skill.

## 17. Format

- `scripts/check-frontmatter` reports a frontmatter that does not parse as YAML, a name that breaks the naming rules or differs from the folder name, and a description that is missing or longer than the 1,024 characters that claude.ai stores. A runtime that cannot read the frontmatter rejects the skill without telling the user why.
- Where you cannot run the script, read the frontmatter. An unquoted value breaks YAML when it contains a colon followed by a space, contains a space followed by `#`, or starts with a character YAML reads as syntax (brackets, braces, `*`, `&`, `!`, `|`, `>` and the like). Also check the environment's own frontmatter rules (other keys, other limits).
- Fix a value that breaks YAML by quoting or rewording it. Rewording a description is also checkpoint 14, so keep what it says about when to use the skill. Shorten a description over the limit by moving details needed only after the skill is chosen into the body.
