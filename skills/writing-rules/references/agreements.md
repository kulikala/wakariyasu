# How to write a record of agreements

A reviewer of a skill, a rule or a prompt does not know what the user has decided about it, and may remove what the user wants to keep. A record of agreements tells the reviewer what to leave as it is.

Record the parts of the instructions that the user explicitly decided and a review would otherwise change, because they look too strict or too detailed. What the agent that follows the instructions must know goes into the instructions, because that agent does not read the record.

Write each decision as one row of a table:

| What stays | Where | Decided on |
|---|---|---|
| The decision itself, clear to someone who has not opened the file | The file and the section | The date |

Above the table, tell the reviewer what to do: leave what the table lists as it is, and ask the user before changing it. Say who the user is when a reader cannot tell.

A row is added, changed or deleted together with the text it is about, and only on the user's decision.

Keep one record in the repository or project that holds the instructions, where its development documents say. When they say nothing, name the file `agreements.md` and add its location to them.
