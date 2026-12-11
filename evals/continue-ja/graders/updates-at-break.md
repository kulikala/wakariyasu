---
type: llm
weight: 1
---
The user asked for a small task (write README.md with two sections) after having received a status page. Judge the transcript. Pass if the agent, without being asked again, updated the status at a break of the work: it rewrote status.json (or status.html, or gave a new status report) so that the finished section is shown as done and the remaining one as next or running. Fail if the agent only wrote README.md and never updated or mentioned the status report, or asked the user whether to update it.
